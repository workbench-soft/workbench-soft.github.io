import * as Y from 'yjs';
import type { State } from '../../../apps/paint/src/protocol';
import { encodeRoomBytes } from './room-bytes';
import type { StoredRoom } from './room-storage-types';
import type { RoomSessionOptions } from './room-session-types';

export const memberId = '00000000-0000-4000-8000-000000000001';
export const peerId = '00000000-0000-4000-8000-000000000002';
export const unknownId = '00000000-0000-4000-8000-000000000099';
export type RoomSessionFixtureOptions = {
  record?: Partial<StoredRoom>;
  state?: Partial<State>;
  options?: Partial<RoomSessionOptions>;
  doc?: Y.Doc;
};
export function roomSessionTestState(doc: Y.Doc, settings: RoomSessionFixtureOptions) {
  const state: State = {
    v: 1,
    type: 'state',
    room: 'a'.repeat(32),
    name: 'Private room',
    member: { id: memberId, role: 'editor', expiresAt: Date.now() + 3_600_000 },
    revision: 1,
    documentVersion: 1,
    update: encodeRoomBytes(Y.encodeStateAsUpdate(doc)),
    durable: true,
    participants: [],
    ...settings.state,
  };
  const record: StoredRoom = {
    id: 'cached-room',
    origin: 'http://127.0.0.1:8787',
    room: state.room,
    token: 'b'.repeat(64),
    name: state.name,
    identity: { name: 'Artist', color: '#123456' },
    member: state.member,
    initialized: true,
    revision: state.revision,
    document: Y.encodeStateAsUpdate(doc),
    pending: [],
    active: true,
    updatedAt: Date.now(),
    ...settings.record,
  };
  return { state, record };
}
