import { vi } from 'vitest';
import type { RoomStorage, StoredRoom, StoredRoomAsset } from './room-storage-types';

export function roomMemoryFixture() {
  const records = new Map<string, StoredRoom>();
  const assets = new Map<string, StoredRoomAsset>();
  let failSave = false;
  let failAsset = false;
  const storage: RoomStorage = {
    save: vi.fn(async (record) => {
      if (failSave) throw new Error('Storage unavailable');
      records.set(record.id, structuredClone(record));
    }),
    get: vi.fn(async (id) => structuredClone(records.get(id))),
    list: vi.fn(async () => structuredClone([...records.values()])),
    asset: vi.fn(async (id, digest) => structuredClone(assets.get(id + ':' + digest))),
    saveAsset: vi.fn(async (asset) => {
      if (failAsset) throw new Error('Asset storage unavailable');
      assets.set(asset.id, structuredClone(asset));
    }),
    remove: vi.fn(async (id) => {
      records.delete(id);
      for (const [key, asset] of assets) if (asset.roomId === id) assets.delete(key);
    }),
    close: vi.fn(),
  };
  return {
    storage,
    records,
    assets,
    failSave: (value: boolean) => {
      failSave = value;
    },
    failAsset: (value: boolean) => {
      failAsset = value;
    },
  };
}
