import type { PaintPresence } from '../../../src/paint/collaboration/presence-types';
import type { ServerMessage } from '../src/protocol';
import { activeMember } from './auth';
import type { PaintRoom } from './room';
import { publicMember, type MemberRecord } from './record';
import { acceptPeer, denyPeer, type Peer } from './peer-attachment';
import { peerMessage } from './peer-message';
export class Peers {
  private readonly presence = new Map<string, PaintPresence | null>();
  constructor(private room: PaintRoom) {}
  accept(socket: WebSocket, member: MemberRecord) {
    acceptPeer(this.room, socket, member);
  }
  roster() {
    const peers = new Map<string, { member: ReturnType<typeof publicMember>; presence: PaintPresence | null }>();
    for (const ws of this.room.ctx.getWebSockets()) {
      if (ws.readyState !== 1) continue;
      const peer = ws.deserializeAttachment() as Peer;
      const member = peer && activeMember(this.room.record, peer.memberId);
      if (member) peers.set(member.id, { member: publicMember(member), presence: this.presence.get(peer.id) ?? null });
    }
    return [...peers.values()];
  }
  broadcast(message: ServerMessage) {
    const raw = JSON.stringify(message);
    for (const ws of this.room.ctx.getWebSockets()) {
      if (ws.readyState !== 1) continue;
      const peer = ws.deserializeAttachment() as Peer;
      if (!peer || !activeMember(this.room.record, peer.memberId)) {
        denyPeer(ws, 'access-expired-or-revoked');
        continue;
      }
      try {
        ws.send(raw);
      } catch {
        try {
          ws.close(1011, 'Connection unavailable');
        } catch {}
      }
    }
  }
  revoke(id: string) {
    for (const ws of this.room.ctx.getWebSockets()) {
      if ((ws.deserializeAttachment() as Peer)?.memberId === id) denyPeer(ws, 'access-changed');
    }
    this.broadcast({ v: 1, type: 'leave', memberId: id });
  }
  prune() {
    for (const ws of this.room.ctx.getWebSockets()) {
      const peer = ws.deserializeAttachment() as Peer;
      if (!peer || !activeMember(this.room.record, peer.memberId)) denyPeer(ws, 'access-expired-or-revoked');
    }
  }
  closed(ws: WebSocket) {
    const peer = ws.deserializeAttachment() as Peer;
    if (!peer) return;
    this.presence.delete(peer.id);
    try {
      ws.serializeAttachment(null);
    } catch {}
    const another = this.room.ctx
      .getWebSockets()
      .some(
        (other) =>
          other !== ws && other.readyState === 1 && (other.deserializeAttachment() as Peer)?.memberId === peer.memberId,
      );
    if (!another) this.broadcast({ v: 1, type: 'leave', memberId: peer.memberId });
  }
  message(ws: WebSocket, raw: string | ArrayBuffer) {
    return peerMessage(this.room, ws, raw, this.presence, (message) => this.broadcast(message));
  }
  clearPresence() {
    this.presence.clear();
    for (const peer of this.roster()) this.broadcast({ v: 1, type: 'presence', member: peer.member, presence: null });
  }
}
