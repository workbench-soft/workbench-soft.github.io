import { DurableObject } from 'cloudflare:workers';
import { bodies, seed, type Blueprint } from '../src/shared/machine.ts';
import { LEVELS, levelBlueprint } from '../src/shared/machine-levels.ts';
import { applyEdit, type Command } from '../src/shared/machine-commands.ts';
import { MachineSimulation } from './machine-simulation.ts';
import { MachinePeers } from './machine-peers.ts';

export class MachineRoom extends DurableObject<Env> {
  private design: Blueprint = levelBlueprint(0);
  private readonly sim = new MachineSimulation();
  private readonly peers: MachinePeers;
  private rev = 0;
  private level = 0;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.peers = new MachinePeers(ctx);
    void ctx.blockConcurrencyWhile(async () => {
      this.design = (await ctx.storage.get<Blueprint>('design')) ?? levelBlueprint(0);
      this.sim.live = bodies(this.design);
      this.rev = (await ctx.storage.get<number>('rev')) ?? 0;
      this.level = (await ctx.storage.get<number>('level')) ?? 0;
      this.sim.won = (await ctx.storage.get<boolean>('won')) ?? false;
    });
  }

  async fetch(): Promise<Response> {
    if (this.peers.sockets().length >= 12) return new Response('Room full', { status: 429 });
    const [client, server] = Object.values(new WebSocketPair());
    this.peers.accept(server);
    this.sendState(server);
    this.peers.broadcast({ t: 'peers', count: this.peers.sockets().length });
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer): Promise<void> {
    const msg = this.peers.parse(ws, raw);
    if (!msg) return;
    if (await this.transport(msg)) return;
    if (this.sim.running) return this.sendState(ws);
    if (applyEdit(this.design, this.level, msg)) {
      this.sim.reset(this.design);
      await this.ctx.storage.put({ design: this.design, rev: ++this.rev, won: false });
      this.sendState();
    } else {
      ws.send(
        JSON.stringify({ t: 'notice', message: 'Edit not applied: check the part limit, selection or connection.' }),
      );
      this.sendState(ws);
    }
  }

  private async transport(msg: Command): Promise<boolean> {
    if (
      msg.t === 'level' &&
      typeof msg.level === 'number' &&
      Number.isInteger(msg.level) &&
      msg.level >= -1 &&
      msg.level < LEVELS.length
    ) {
      this.level = msg.level;
      this.design = this.level < 0 ? seed() : levelBlueprint(this.level);
      this.sim.reset(this.design);
      await this.ctx.storage.put({ design: this.design, level: this.level, won: false, rev: ++this.rev });
    } else if (msg.t === 'play') {
      if (this.sim.won) {
        this.sim.reset(this.design);
        await this.ctx.storage.put('won', false);
      }
      this.sim.play(this.design, this.level, {
        hasPeers: () => this.peers.sockets().length > 0,
        broadcast: (value) => this.peers.broadcast(value),
        changed: () => this.sendState(),
        victory: () => void this.ctx.storage.put('won', true),
      });
    } else if (msg.t === 'pause' || msg.t === 'reset') {
      this.sim.stop();
      if (msg.t === 'reset') {
        this.sim.reset(this.design);
        await this.ctx.storage.put('won', false);
      }
    } else return false;
    this.sendState();
    return true;
  }

  webSocketClose(ws: WebSocket): void {
    if (!this.peers.disconnect(ws)) this.sim.stop();
  }

  webSocketError(ws: WebSocket): void {
    this.webSocketClose(ws);
  }

  private sendState(ws?: WebSocket) {
    const value = {
      t: 'state',
      design: this.design,
      live: this.sim.live,
      rev: this.rev,
      level: this.level,
      won: this.sim.won,
      running: this.sim.running,
      count: this.peers.sockets().length,
    };
    if (ws) ws.send(JSON.stringify(value));
    else this.peers.broadcast(value);
  }
}
