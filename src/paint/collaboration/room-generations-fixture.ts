import * as Y from 'yjs';
import { vi } from 'vitest';
import { roomV2Fixture } from './room-project-v2-fixture';
import { initialRoomDocumentV2 } from './room-project-document-v2';
import { readDocumentV2 } from './document-v2-read';
import { encodeRoomBytes } from './room-bytes';
import type { StoredRoom } from './room-storage-types';

export async function retainedGenerationFixture() {
  const f = await roomV2Fixture();
  const historical = readDocumentV2(f.doc);
  const record: StoredRoom = {
    ...f.prepared.record,
    epoch: 2,
    revision: 5,
    document: initialRoomDocumentV2(historical.header, historical.layers, 2),
    confirmed: undefined,
    pending: [{ id: crypto.randomUUID(), epoch: 2, update: new Uint8Array([0, 0]) }],
  };
  await f.storage.save(record);
  const listing = {
    v: 1,
    epoch: 2,
    revision: 5,
    retained: [
      { epoch: 1, revision: 4, expiresAt: Date.now() + 60_000, reason: 'checkpoint', width: 2, height: 2, layers: 1 },
    ],
  };
  const state = {
    v: 1,
    type: 'state',
    room: record.room,
    name: record.name,
    member: record.member,
    revision: 4,
    documentVersion: 2,
    epoch: 1,
    update: encodeRoomBytes(Y.encodeStateAsUpdate(f.doc)),
    durable: true,
    participants: [],
  };
  const room = vi.fn(async (_credential: unknown, suffix: string) => {
    if (suffix === '/generations') return structuredClone(listing);
    if (suffix === '/generations/1') return structuredClone(state);
    throw new Error('Unexpected generation route');
  });
  return {
    ...f,
    record,
    listing,
    state,
    api: { ...f.api, room },
    close() {
      f.prepared.dispose();
      f.doc.destroy();
    },
  };
}
