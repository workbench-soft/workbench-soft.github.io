import { DurableObject } from 'cloudflare:workers';
import { MachinePeers } from './machine-peers.ts';
import { MachineRoomSession } from './machine-room-session.ts';
import { RoomQueue } from './machine-room-queue.ts';
import { RoomMembers } from './machine-room-members.ts';
import { activePeer } from './machine-peer-access.ts';
import { closeRoomPeer } from './machine-room-peer-close.ts';
import { fetchMachineRoom } from './machine-room-fetch.ts';
import { checkpointHooks } from './machine-room-checkpoint-hooks.ts';
import { sendRoomSnapshot } from './machine-room-snapshot.ts';
import { roomCommand } from './machine-room-command.ts';
import { MachineInspection } from './machine-inspection-session.ts';
import { HEARTBEAT_PING, HEARTBEAT_PONG } from '../src/shared/machine-heartbeat.ts';
import { CHECKPOINT_UNSAVED } from './machine-checkpoint-recovery.ts';
import { reconcileRecoveredPeers } from './machine-room-rehydrate.ts';
import { deliverRoomProfiles, linkRoomProfile } from './machine-room-profile-runtime.ts';

export class MachineRoom extends DurableObject<Env> {
  private readonly session: MachineRoomSession;
  private readonly peers: MachinePeers;
  private readonly queue = new RoomQueue();
  private readonly members: RoomMembers;
  private readonly inspection = new MachineInspection();

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair(HEARTBEAT_PING, HEARTBEAT_PONG));
    this.peers = new MachinePeers(ctx);
    this.members = new RoomMembers(ctx.storage);
    this.session = new MachineRoomSession(ctx.storage);
    void ctx.blockConcurrencyWhile(async () => {
      await this.session.load();
      this.peers.prune(await this.members.roster());
      reconcileRecoveredPeers(this.session, this.peers);
      this.inspection.restore(this.peers);
    });
  }
  async fetch(request: Request): Promise<Response> {
    return this.queue.run(() =>
      new URL(request.url).pathname.endsWith('/profile-link')
        ? linkRoomProfile(request, this.members, this.ctx.storage, this.env)
        : fetchMachineRoom(request, this.members, this.peers, this.ctx.storage, (ws) => this.sendState(ws), this.session),
    );
  }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer): Promise<void> {
    const msg = this.peers.parse(ws, raw);
    if (!msg) return;
    await this.queue.run(async () => {
      if (!activePeer(ws)) return;
      try {
        if (await this.inspection.handle(this.session, this.peers, ws, msg)) return;
        await roomCommand(this.session, this.peers, ws, msg, this.hooks(), (target) => this.sendState(target));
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
      this.inspection,
    );
  }
  private saveFailed() {
    const message =
      this.session.sim.recoveryNotice === CHECKPOINT_UNSAVED
        ? CHECKPOINT_UNSAVED
        : 'Room save failed. Last saved design retained; try again.';
    this.peers.broadcast({ t: 'notice', message });
    this.sendState();
  }

  async webSocketClose(ws: WebSocket): Promise<void> {
    this.inspection.remove(ws);
    await closeRoomPeer(
      this.session,
      this.peers,
      this.queue,
      ws,
      () => this.sendState(),
      () => this.saveFailed(),
    );
  }

  webSocketError = (ws: WebSocket) => this.webSocketClose(ws);
  alarm() {
    return deliverRoomProfiles(this.ctx.storage, this.queue, this.env);
  }

  private sendState(ws?: WebSocket) {
    sendRoomSnapshot(this.session, this.peers, ws);
    this.inspection.capture(this.session, this.peers, true, ws);
  }
}
