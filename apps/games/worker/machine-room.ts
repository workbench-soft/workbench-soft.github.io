import { DurableObject } from 'cloudflare:workers';
import { MachinePeers } from './machine-peers.ts';
import { MachineRoomSession } from './machine-room-session.ts';
import { RoomQueue } from './machine-room-queue.ts';
import { RoomMembers } from './machine-room-members.ts';
import { activePeer, finishPeerClose } from './machine-peer-access.ts';
import { closeRoomPeer } from './machine-room-peer-close.ts';
import { fetchMachineRoom } from './machine-room-fetch.ts';
import { checkpointHooks } from './machine-room-checkpoint-hooks.ts';
import { dispatchRoomMessage, publishRoomState, roomModes, type RoomModes } from './machine-room-dispatch.ts';
import { runtimeOf } from './machine-mode-context.ts';
import { MachineInspection } from './machine-inspection-session.ts';
import { HEARTBEAT_PING, HEARTBEAT_PONG } from '../src/shared/machine-heartbeat.ts';
import { loadMachineRoom, roomSaveFailedNotice } from './machine-room-load.ts';
import { RoomIntake } from './machine-room-intake.ts';
import { RoomDeletion } from './machine-room-delete.ts';

export class MachineRoom extends DurableObject<Env> {
  protected readonly session: MachineRoomSession;
  private readonly peers: MachinePeers;
  private readonly queue = new RoomQueue();
  private readonly members: RoomMembers;
  private readonly inspection = new MachineInspection();
  private readonly modes: RoomModes;
  private readonly deletion: RoomDeletion;
  private readonly intake = new RoomIntake();
  private readonly changed = () => this.sendState();
  private readonly failed = () => this.saveFailed();

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair(HEARTBEAT_PING, HEARTBEAT_PONG));
    this.peers = new MachinePeers(ctx);
    this.members = new RoomMembers(ctx.storage);
    this.deletion = new RoomDeletion(ctx.storage);
    this.session = new MachineRoomSession(ctx.storage);
    this.modes = roomModes(this.session, this.peers, ctx.storage, this.queue, this.inspection);
    void ctx.blockConcurrencyWhile(() =>
      this.deletion.start(() => this.intake.start(env, ctx.storage, () => loadMachineRoom(env, this.parts))),
    );
  }
  async fetch(request: Request): Promise<Response> {
    const send = (ws: WebSocket) => this.sendState(ws);
    return this.queue.run(async () => {
      const refused = this.intake.answer() ?? (await this.deletion.answer(request, this.parts));
      if (refused) return refused;
      // The first snapshot depends on the game mode, so its record loads before admission.
      await runtimeOf(this.modes).catch(() => {});
      return fetchMachineRoom(request, this.members, this.peers, this.ctx.storage, send, this.session);
    });
  }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer): Promise<void> {
    const msg = this.peers.parse(ws, raw);
    if (!msg) return;
    await this.queue.run(async () => {
      if (!activePeer(ws)) return;
      try {
        await dispatchRoomMessage(this.modes, ws, msg, this.hooks());
      } catch {
        this.saveFailed();
      }
    });
  }

  private hooks() {
    return checkpointHooks(this.session, this.peers, this.queue, this.changed, this.failed, this.inspection);
  }
  private saveFailed() {
    roomSaveFailedNotice(this.parts);
    this.sendState();
  }

  async webSocketClose(ws: WebSocket): Promise<void> {
    if (this.deletion.gone) return void finishPeerClose(ws);
    this.inspection.remove(ws);
    await closeRoomPeer(this.session, this.peers, this.queue, ws, this.changed, this.failed);
  }

  webSocketError = (ws: WebSocket) => this.webSocketClose(ws);
  // Rooms once queued credits for guest profiles; a pending alarm deletes that record.
  async alarm() {
    await this.ctx.storage.delete('room-profile-delivery-v1');
  }

  private get parts() {
    return { session: this.session, peers: this.peers, members: this.members, inspection: this.inspection };
  }
  private sendState(ws?: WebSocket) {
    publishRoomState(this.modes, ws);
  }
}
