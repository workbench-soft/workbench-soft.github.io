import { DurableObject } from 'cloudflare:workers';
import { bodies, seed } from '../src/shared/machine.ts';
import { migrateRoomRecord } from '../src/shared/machine-room-record.ts';
import { isLevel, levelBlueprint } from '../src/shared/machine-levels.ts';
import { applyEdit, type Command } from '../src/shared/machine-commands.ts';
import { MachineSimulation } from './machine-simulation.ts';
import { MachinePeers } from './machine-peers.ts';
import { loadRoom, saveRoom } from './machine-room-storage.ts';
import { roomState } from './machine-room-state.ts';

export class MachineRoom extends DurableObject<Env> {
  private record = migrateRoomRecord(new Map());
  private readonly sim = new MachineSimulation();
  private readonly peers: MachinePeers;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.peers = new MachinePeers(ctx);
    void ctx.blockConcurrencyWhile(async () => {
      this.record = await loadRoom(ctx.storage);
      this.sim.live = bodies(this.record.design);
      this.sim.won = this.record.won;
    });
  }

  async fetch(): Promise<Response> {
    if (this.peers.sockets().length >= 12) return new Response('Room full', { status: 429 });
    const [client, server] = Object.values(new WebSocketPair());
    this.peers.accept(server);
    this.sendState(server);
    this.peers.announce();
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer): Promise<void> {
    const msg = this.peers.parse(ws, raw);
    if (!msg) return;
    if (await this.transport(msg)) return;
    if (this.sim.running) return this.sendState(ws);
    if (applyEdit(this.record.design, this.record.level, msg)) {
      this.sim.reset(this.record.design);
      this.record.rev++;
      await this.persist();
      this.sendState();
    } else {
      const message = 'Edit rejected: another player changed the part, or a limit was reached.';
      ws.send(JSON.stringify({ t: 'notice', message }));
      this.sendState(ws);
    }
  }

  private async transport(msg: Command): Promise<boolean> {
    if (msg.t === 'level' && isLevel(msg.level)) {
      this.record.level = msg.level;
      this.record.design = this.record.level === -1 ? seed() : levelBlueprint(this.record.level);
      this.sim.reset(this.record.design);
      this.record.rev++;
      await this.persist();
    } else if (msg.t === 'play') {
      if (this.sim.won) {
        this.sim.reset(this.record.design);
        await this.persist();
      }
      this.sim.play(this.record.design, this.record.level, {
        hasPeers: () => this.peers.sockets().length > 0,
        broadcast: (value) => this.peers.broadcast(value),
        changed: () => this.sendState(),
        victory: () => void this.persist(),
      });
    } else if (msg.t === 'pause' || msg.t === 'reset') {
      if (msg.t === 'reset') {
        this.sim.reset(this.record.design);
        await this.persist();
      } else this.sim.stop();
    } else return false;
    this.sendState();
    return true;
  }

  webSocketClose(ws: WebSocket): void {
    if (!this.peers.disconnect(ws)) this.sim.stop();
  }

  webSocketError = (ws: WebSocket) => this.webSocketClose(ws);

  private persist() {
    this.record.won = this.sim.won;
    return saveRoom(this.ctx.storage, { ...this.record });
  }

  private sendState(ws?: WebSocket) {
    this.peers.send(roomState(this.record, this.sim, this.peers.sockets().length), ws);
  }
}
