import * as Y from 'yjs';
import { vi } from 'vitest';
import { createRoomApi } from './room-api';
import { sharedFixtureDocument } from './editor-connection-fixture';
import type { RoomStorage, StoredRoom } from './room-storage-types';
import { coordinatorEditorFixture } from './room-coordinator-editor-fixture';

export function coordinatorFixture() {
  const doc = sharedFixtureDocument();
  const record: StoredRoom = {
    id: '00000000-0000-4000-8000-000000000001',
    origin: 'https://paint-sync.workbench-soft.com',
    room: 'a'.repeat(32),
    token: 'b'.repeat(64),
    name: 'Recovered painting',
    identity: { name: 'Painter', color: '#3260cc' },
    member: {
      id: '00000000-0000-4000-8000-000000000002',
      role: 'editor',
      expiresAt: Date.now() + 3600000,
    },
    initialized: true,
    revision: 1,
    document: Y.encodeStateAsUpdate(doc),
    pending: [],
    active: true,
    rejected: 'access',
    updatedAt: Date.now(),
  };
  doc.destroy();
  const records = new Map([[record.id, structuredClone(record)]]);
  const storage: RoomStorage = {
    save: vi.fn(async (value) => {
      records.set(value.id, structuredClone(value));
    }),
    get: async (id) => {
      const value = records.get(id);
      return value && structuredClone(value);
    },
    list: async () => Array.from(records.values(), (value) => structuredClone(value)),
    asset: async () => undefined,
    saveAsset: async () => {},
    remove: async (id) => {
      records.delete(id);
    },
    close: vi.fn(),
  };
  const request = vi.fn(async () => {
    throw new Error('No network allowed');
  });
  const api = createRoomApi({ fetch: request });
  const held = new Set<string>();
  const locks = {
    async request(name: string, _options: unknown, callback: (lock: object | null) => Promise<void>) {
      if (held.has(name)) return callback(null);
      held.add(name);
      try {
        await callback({ name });
      } finally {
        held.delete(name);
      }
    },
  } as LockManager;
  const editor = coordinatorEditorFixture;
  return { record, records, storage, api, request, locks, held, editor };
}
