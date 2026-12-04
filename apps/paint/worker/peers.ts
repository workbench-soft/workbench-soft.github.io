import { validatePaintPresence } from '../../../src/paint/collaboration/presence-validation';
import type { PaintPresence } from '../../../src/paint/collaboration/presence-types';
import type { ServerMessage } from '../src/protocol';
import { limits } from '../src/protocol';
import { activeMember } from './auth';
import { object, fail, RoomError } from './errors';
import type { PaintRoom } from './room';
import { publicMember, type MemberRecord } from './record';
import { consume, type Rate } from './rate';
import { commit } from './commit';
import type { SharedHeader } from '../../../src/paint/collaboration/layer-metadata';
import { documentV2Roots } from '../../../src/paint/collaboration/document-v2-types';

type Peer = { id: string; memberId: string; presenceRate: Rate; editRate: Rate; byteRate: Rate };
export class Peers {
  private readonly presence = new Map<string, PaintPresence | null>();
  constructor(private room: PaintRoom) {}
  private deny(ws: WebSocket, reason: 'access-changed' | 'access-expired-or-revoked') {
    try {
      ws.send(JSON.stringify({ v: 1, type: 'access-denied', reason }));
    } catch {}
    try {
      ws.close(4403, 'Access changed or expired');
    } catch {}
  }
  accept(socket: WebSocket, member: MemberRecord) {
    this.room.ctx.acceptWebSocket(socket);
    const at = Date.now();
    // Hibernation attachments are bounded; ephemeral point arrays stay in memory.
    socket.serializeAttachment({
      id: crypto.randomUUID(),
      memberId: member.id,
      presenceRate: { tokens: 25, at },
      editRate: { tokens: 16, at },
      byteRate: { tokens: 8 * limits.updateBytes, at },
    } satisfies Peer);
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
        this.deny(ws, 'access-expired-or-revoked');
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
      if ((ws.deserializeAttachment() as Peer)?.memberId === id) this.deny(ws, 'access-changed');
    }
    this.broadcast({ v: 1, type: 'leave', memberId: id });
  }
  prune() {
    for (const ws of this.room.ctx.getWebSockets()) {
      const peer = ws.deserializeAttachment() as Peer;
      if (!peer || !activeMember(this.room.record, peer.memberId)) this.deny(ws, 'access-expired-or-revoked');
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
  async message(ws: WebSocket, raw: string | ArrayBuffer) {
    if (ws.readyState !== 1) return;
    const peer = ws.deserializeAttachment() as Peer;
    const member = peer && activeMember(this.room.record, peer.memberId);
    if (!member) {
      this.deny(ws, 'access-expired-or-revoked');
      return;
    }
    let id = '';
    try {
      if (typeof raw !== 'string' || raw.length > Math.ceil(limits.updateBytes / 3) * 4 + 1024)
        fail(413, 'frame-too-large');
      const value = object(JSON.parse(raw));
      id = typeof value.id === 'string' && value.id.length <= 36 ? value.id : '';
      if (value.v !== 1) fail(400, 'protocol-version');
      if (value.type === 'presence') {
        if (
          raw.length > limits.presenceBytes ||
          Object.keys(value).some((key) => !['v', 'type', 'presence'].includes(key))
        )
          fail(400, 'invalid-presence');
        const size = this.room.doc
          .getMap(this.room.record?.documentVersion === 2 ? documentV2Roots.metadata : 'paint:metadata:v1')
          .get('header') as SharedHeader;
        const presence = value.presence === null ? null : validatePaintPresence(value.presence, size);
        if (value.presence !== null && !presence) fail(400, 'invalid-presence');
        const previous = this.presence.get(peer.id) ?? null;
        if (!previous && !presence) return;
        const terminal =
          !presence ||
          (previous?.stroke && !presence.stroke) ||
          (previous?.selection && !presence.selection) ||
          (previous?.cursor && !presence.cursor);
        if (!terminal && !consume(peer.presenceRate, 1, 25, 20)) return;
        this.presence.set(peer.id, presence);
        ws.serializeAttachment(peer);
        this.broadcast({ v: 1, type: 'presence', member: publicMember(member), presence });
        return;
      }
      if (
        !consume(peer.editRate, 1, 16, 8) ||
        !consume(peer.byteRate, raw.length, 8 * limits.updateBytes, limits.updateBytes / 2)
      )
        fail(429, 'edit-rate-limit');
      ws.serializeAttachment(peer);
      const ack = await commit(this.room, member, value, 'commit');
      ws.send(JSON.stringify(ack));
    } catch (error) {
      const reason =
        error instanceof RoomError
          ? error.reason
          : error instanceof SyntaxError
            ? 'invalid-json'
            : 'storage-unavailable';
      try {
        ws.send(
          JSON.stringify({
            v: 1,
            type: 'reject',
            id,
            reason,
            revision: this.room.record?.revision ?? 0,
            ...(this.room.record?.documentVersion === 2 ? { epoch: this.room.record.epoch } : {}),
          }),
        );
      } catch {}
    }
  }
  clearPresence() {
    this.presence.clear();
    for (const peer of this.roster()) this.broadcast({ v: 1, type: 'presence', member: peer.member, presence: null });
  }
}
