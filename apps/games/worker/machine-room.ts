import { DurableObject } from 'cloudflare:workers';
import { MachinePeers } from './machine-peers.ts';
import { MachineRoomSession } from './machine-room-session.ts';
import { RoomQueue } from './machine-room-queue.ts';
import { RoomMembers } from './machine-room-members.ts';
import { activePeer } from './machine-peer-access.ts';
import { fetchMachineRoom } from './machine-room-fetch.ts';
import { checkpointHooks } from './machine-room-checkpoint-hooks.ts';
import { roomState } from './machine-room-state.ts';
import { EDIT_COMMAND, parseEditEnvelope } from '../src/shared/machine-edit-envelope.ts';

export class MachineRoom extends DurableObject<Env> {
  private readonly session: MachineRoomSession;
  private readonly peers: MachinePeers;
  private readonly queue = new RoomQueue();
  private readonly members: RoomMembers;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.peers = new MachinePeers(ctx);
    this.members = new RoomMembers(ctx.storage);
    this.session = new MachineRoomSession(ctx.storage);
    void ctx.blockConcurrencyWhile(async () => {
      await this.session.load();
      this.peers.prune(await this.members.roster());
    });
  }

  async fetch(request: Request): Promise<Response> {
    return this.queue.run(() =>
      fetchMachineRoom(request, this.members, this.peers, this.ctx.storage, (ws) => this.sendState(ws), this.session),
    );
  }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer): Promise<void> {
    const msg = this.peers.parse(ws, raw);
    if (!msg) return;
    await this.queue.run(async () => {
      if (!activePeer(ws)) return;
      try {
        if (msg.t === EDIT_COMMAND) {
          const envelope = parseEditEnvelope(msg);
          if (!envelope) {
            this.peers.send({ t: 'notice', message: 'Invalid versioned edit command.' }, ws);
            return;
          }
          const before = this.session.record.rev;
          const result = await this.session.versionedEdit(envelope, this.peers.actorId(ws));
          this.peers.send(result, ws);
          this.sendState(this.session.record.rev === before ? ws : undefined);
          return;
        }
        const actor = this.peers.actorId(ws);
        if ((await this.session.transport(msg, this.hooks(), actor)) || (await this.session.edit(msg))) {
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
    return checkpointHooks(
      this.session,
      this.peers,
      this.queue,
      () => this.sendState(),
      () => this.saveFailed(),
    );
  }
  private saveFailed() {
    this.peers.broadcast({ t: 'notice', message: 'Room save failed. Last saved design retained; try again.' });
    this.sendState();
  }

  async webSocketClose(ws: WebSocket): Promise<void> {
    // Complete the reciprocal close even on local runtimes without automatic replies.
    try {
      ws.close();
    } catch {
      // A transport error or an already-closed socket still needs cleanup.
    }
    await this.queue.run(async () => {
      if (this.peers.disconnect(ws)) return;
      try {
        await this.session.pause();
      } catch {
        this.saveFailed();
      }
    });
  }

  webSocketError = (ws: WebSocket) => this.webSocketClose(ws);

  private sendState(ws?: WebSocket) {
    const { record, sim, campaign } = this.session;
    this.peers.send(roomState(record, sim, this.peers.sockets().length, campaign.count), ws);
  }
}
