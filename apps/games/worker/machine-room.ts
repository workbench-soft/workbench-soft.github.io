import { DurableObject } from 'cloudflare:workers';
import { MachinePeers } from './machine-peers.ts';
import { MachineRoomSession } from './machine-room-session.ts';
import { RoomQueue } from './machine-room-queue.ts';
import { roomState } from './machine-room-state.ts';

export class MachineRoom extends DurableObject<Env> {
  private readonly session: MachineRoomSession;
  private readonly peers: MachinePeers;
  private readonly queue = new RoomQueue();

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.peers = new MachinePeers(ctx);
    this.session = new MachineRoomSession(ctx.storage);
    void ctx.blockConcurrencyWhile(() => this.session.load());
  }

  async fetch(): Promise<Response> {
    return this.queue.run(() => {
      if (this.peers.sockets().length >= 12) return new Response('Room full', { status: 429 });
      const [client, server] = Object.values(new WebSocketPair());
      this.peers.accept(server);
      this.sendState(server);
      this.peers.announce();
      return new Response(null, { status: 101, webSocket: client });
    });
  }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer): Promise<void> {
    const msg = this.peers.parse(ws, raw);
    if (!msg) return;
    await this.queue.run(async () => {
      try {
        if ((await this.session.transport(msg, this.hooks())) || (await this.session.edit(msg))) {
          this.sendState();
          return;
        }
        const message = 'Edit rejected: another player changed the part, or a limit was reached.';
        this.peers.send({ t: 'notice', message }, ws);
        this.sendState(ws);
      } catch {
        this.saveFailed();
      }
    });
  }

  private hooks() {
    return {
      hasPeers: () => this.peers.sockets().length > 0,
      broadcast: (value: unknown) => this.peers.broadcast(value),
      changed: () => this.sendState(),
      victory: () => {
        void this.queue.run(async () => {
          try {
            await this.session.victory();
            this.sendState();
          } catch {
            this.saveFailed();
          }
        });
      },
    };
  }

  private saveFailed() {
    this.peers.broadcast({ t: 'notice', message: 'Room save failed. Last saved design retained; try again.' });
    this.sendState();
  }

  webSocketClose(ws: WebSocket): void {
    if (!this.peers.disconnect(ws)) this.session.sim.stop();
  }

  webSocketError = (ws: WebSocket) => this.webSocketClose(ws);

  private sendState(ws?: WebSocket) {
    this.peers.send(roomState(this.session.record, this.session.sim, this.peers.sockets().length), ws);
  }
}
