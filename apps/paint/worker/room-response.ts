import * as Y from 'yjs';
import { base64 } from './bytes';
import { publicMember, type MemberRecord } from './record';
import type { PaintRoom } from './room';
import type { State } from '../src/protocol';
export function roomInfo(room: PaintRoom, member: MemberRecord, status = 200) {
  const record = room.required();
  return Response.json(
    {
      v: 1,
      room: record.room,
      name: record.name,
      member: publicMember(member),
      initialized: record.initialized,
      revision: record.revision,
      documentVersion: record.documentVersion ?? 1,
      ...((record.documentVersion ?? 1) >= 2 ? { epoch: record.epoch } : {}),
    },
    { status },
  );
}
export function roomState(
  room: PaintRoom,
  member: MemberRecord,
): State | (Omit<State, 'documentVersion'> & { documentVersion: 3 }) {
  const record = room.required();
  return {
    v: 1,
    type: 'state',
    room: record.room,
    name: record.name,
    member: publicMember(member),
    revision: record.revision,
    documentVersion: record.documentVersion ?? 1,
    ...((record.documentVersion ?? 1) >= 2 ? { epoch: record.epoch } : {}),
    update: base64(Y.encodeStateAsUpdate(room.doc)),
    durable: true,
    participants: room.peers.roster(),
  };
}
