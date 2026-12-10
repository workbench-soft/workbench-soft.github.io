import type { Command } from '../src/shared/machine-commands.ts';
import type { RunCommand } from '../src/shared/machine-run-control-command.ts';
import type { Participant } from './machine-member-capability.ts';
import { activePeer, revokePeer, removeInactiveMembers, type Peer } from './machine-peer-access.ts';
import { parsePeerMessage, ORDINARY_MESSAGE_LIMIT, BULK_EDIT_MESSAGE_LIMIT } from './machine-peer-message.ts';
import { consumePeerEdit } from './machine-peer-quota.ts';
import { chargeInvalid } from './machine-peer-junk.ts';
import { parseInspectionCommand } from '../src/shared/machine-inspection-protocol.ts';
import { consumeInspection } from './machine-peer-inspection.ts';
import { acceptFrameAck, sendPeerMessage, isFrame } from './machine-peer-frame.ts';
import { HEARTBEAT_VERSION } from '../src/shared/machine-heartbeat.ts';
import { publishedRoomCursor } from './machine-peer-publication.ts';

export class MachinePeers {
  constructor(private readonly ctx: DurableObjectState) {}

  sockets() {
    return this.ctx.getWebSockets().filter(activePeer);
  }

  accept(server: WebSocket, member?: Participant, frameAck = false) {
    this.ctx.acceptWebSocket(server);
    const id = crypto.randomUUID();
    const frameWindow = frameAck ? { sent: 0, acknowledged: 0 } : undefined;
    server.serializeAttachment({ id, last: 0, cursor: 0, member, frameWindow } satisfies Peer);
    server.send(JSON.stringify({ t: 'welcome', id, member, frameAck, heartbeat: HEARTBEAT_VERSION }));
  }

  actorId(ws: WebSocket): string | undefined {
    return (ws.deserializeAttachment() as Peer).member?.participantId;
  }

  prune(members: Participant[]) {
    removeInactiveMembers(this.sockets(), members);
  }

  revoke(participantId: string) {
    for (const ws of this.sockets()) if (this.actorId(ws) === participantId) revokePeer(ws);
  }

  parse(ws: WebSocket, raw: string | ArrayBuffer): Command | RunCommand | undefined {
    if (!activePeer(ws)) return;
    const peer = ws.deserializeAttachment() as Peer;
    const now = Date.now();
    if (typeof raw !== 'string' || raw.length > BULK_EDIT_MESSAGE_LIMIT) return chargeInvalid(ws, peer, now);
    const large = raw.length > ORDINARY_MESSAGE_LIMIT;
    // Charge enlarged parsing work even when the payload turns out to be invalid.
    if (large && !consumePeerEdit(ws, peer, now)) return;
    const msg = parsePeerMessage(raw);
    if (!msg) return chargeInvalid(ws, peer, now);
    if (msg.t === 'frame-ack') {
      if (!large) acceptFrameAck(ws, peer, msg);
      return;
    }
    const inspection = parseInspectionCommand(msg);
    if (inspection) return consumeInspection(ws, peer, inspection, now) ? inspection : undefined;
    if (msg.t === 'cursor') {
      if (
        now - peer.cursor < 80 ||
        !Number.isFinite(msg.x) ||
        !Number.isFinite(msg.y) ||
        Math.abs(msg.x ?? 0) > 16384 ||
        Math.abs(msg.y ?? 0) > 16384
      )
        return;
      peer.cursor = now;
      ws.serializeAttachment(peer);
      this.broadcast({ t: 'cursor', id: peer.id, x: msg.x, y: msg.y }, ws);
      return;
    }
    if (!large && !consumePeerEdit(ws, peer, now)) return;
    return msg;
  }

  announce() {
    this.broadcast({ t: 'peers', count: this.sockets().length });
  }

  send(value: unknown, ws?: WebSocket) {
    if (!ws) this.broadcast(value);
    else if (activePeer(ws)) sendPeerMessage(ws, JSON.stringify(value), isFrame(value), publishedRoomCursor(value));
  }

  disconnect(ws: WebSocket) {
    const peer = ws.deserializeAttachment() as Peer;
    const others = this.sockets().filter((s) => s !== ws);
    this.broadcast({ t: 'leave', id: peer.id }, ws);
    this.broadcast({ t: 'peers', count: others.length }, ws);
    return others.length;
  }

  broadcast(value: unknown, except?: WebSocket) {
    const text = JSON.stringify(value);
    const frame = isFrame(value),
      publication = publishedRoomCursor(value);
    for (const ws of this.sockets()) if (ws !== except) sendPeerMessage(ws, text, frame, publication);
  }
}
