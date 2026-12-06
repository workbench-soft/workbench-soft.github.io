import { openDB, type DBSchema } from 'idb';
import type { RoomStorage, StoredRoom, StoredRoomAsset } from './room-storage-types';

interface Schema extends DBSchema {
  rooms: { key: string; value: StoredRoom };
  assets: { key: string; value: StoredRoomAsset; indexes: { room: string } };
}
export async function openRoomStorage(name = 'paint:authorized-shared:v1'): Promise<RoomStorage> {
  const database = await openDB<Schema>(name, 1, {
    upgrade(db) {
      db.createObjectStore('rooms', { keyPath: 'id' });
      db.createObjectStore('assets', { keyPath: 'id' }).createIndex('room', 'roomId');
    },
  });
  return {
    async save(record) {
      await database.put('rooms', structuredClone(record));
    },
    get: (id) => database.get('rooms', id),
    list: () => database.getAll('rooms'),
    asset: (roomId, digest) => database.get('assets', roomId + ':' + digest),
    async saveAsset(asset) {
      await database.put('assets', structuredClone(asset));
    },
    async remove(id) {
      const tx = database.transaction(['rooms', 'assets'], 'readwrite');
      await tx.objectStore('rooms').delete(id);
      let cursor = await tx.objectStore('assets').index('room').openCursor(id);
      while (cursor) {
        await cursor.delete();
        cursor = await cursor.continue();
      }
      await tx.done;
    },
    close: () => database.close(),
  };
}
