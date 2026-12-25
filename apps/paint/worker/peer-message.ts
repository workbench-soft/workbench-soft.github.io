import { validatePaintPresence } from '../../../src/paint/collaboration/presence-validation';
import type { PaintPresence } from '../../../src/paint/collaboration/presence-types';
import type { SharedHeader } from '../../../src/paint/collaboration/layer-metadata';
import { documentV2Roots } from '../../../src/paint/collaboration/document-v2-types';
import { limits, type ServerMessage } from '../src/protocol';
import { activeMember } from './auth';
import { object, fail, RoomError } from './errors';
import type { PaintRoom } from './room';
import { publicMember } from './record';
import { consume } from './rate';
import { commit } from './commit';
import { denyPeer, type Peer } from './peer-attachment';
export async function peerMessage(
  room: PaintRoom,
  ws: WebSocket,
  raw: string | ArrayBuffer,
  presences: Map<string, PaintPresence | null>,
  broadcast: (message: ServerMessage) => void,
) {
  if (ws.readyState !== 1) return;
  const peer = ws.deserializeAttachment() as Peer;
  const member = peer && activeMember(room.record, peer.memberId);
  if (!member) {
    denyPeer(ws, 'access-expired-or-revoked');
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
      const size = room.doc
        .getMap((room.record?.documentVersion ?? 1) >= 2 ? documentV2Roots.metadata : 'paint:metadata:v1')
        .get('header') as SharedHeader;
      const sample = value.presence === null ? null : validatePaintPresence(value.presence, size);
      if (value.presence !== null && !sample) fail(400, 'invalid-presence');
      const presence = sample && member.role === 'viewer' ? { ...sample, stroke: null } : sample;
      const previous = presences.get(peer.id) ?? null;
      if (!previous && !presence) return;
      const terminal =
        !presence ||
        (previous?.stroke && !presence.stroke) ||
        (previous?.selection && !presence.selection) ||
        (previous?.cursor && !presence.cursor);
      if (!terminal && !consume(peer.presenceRate, 1, 25, 20)) return;
      presences.set(peer.id, presence);
      ws.serializeAttachment(peer);
      broadcast({ v: 1, type: 'presence', member: publicMember(member), presence });
      return;
    }
    if (
      !consume(peer.editRate, 1, 16, 8) ||
      !consume(peer.byteRate, raw.length, 8 * limits.updateBytes, limits.updateBytes / 2)
    )
      fail(429, 'edit-rate-limit');
    ws.serializeAttachment(peer);
    const ack = await commit(room, member, value, 'commit');
    ws.send(JSON.stringify(ack));
  } catch (error) {
    const reason =
      error instanceof RoomError ? error.reason : error instanceof SyntaxError ? 'invalid-json' : 'storage-unavailable';
    try {
      ws.send(
        JSON.stringify({
          v: 1,
          type: 'reject',
          id,
          reason,
          revision: room.record?.revision ?? 0,
          ...((room.record?.documentVersion ?? 1) >= 2 ? { epoch: room.record?.epoch } : {}),
        }),
      );
    } catch {}
  }
}
