import { limits } from '../src/protocol';
import type { Rate } from './rate';
import type { PaintRoom } from './room';
import type { MemberRecord } from './record';
export type Peer = { id: string; memberId: string; presenceRate: Rate; editRate: Rate; byteRate: Rate };
export function denyPeer(ws: WebSocket, reason: 'access-changed' | 'access-expired-or-revoked') {
  try {
    ws.send(JSON.stringify({ v: 1, type: 'access-denied', reason }));
  } catch {}
  try {
    ws.close(4403, 'Access changed or expired');
  } catch {}
}
export function acceptPeer(room: PaintRoom, socket: WebSocket, member: MemberRecord) {
  room.ctx.acceptWebSocket(socket);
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
