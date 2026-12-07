import { openDB, type DBSchema } from 'idb';
import type { StoredRoomAsset } from './room-storage-types';
import type { V3Membership, V3MembershipStorage } from './room-v3-membership-types';

interface Schema extends DBSchema {
  memberships: { key: string; value: V3Membership };
  assets: { key: string; value: StoredRoomAsset; indexes: { room: string } };
}

// Separate from legacy recovery and the member-scoped correction journal.
export async function openV3MembershipStorage(name = 'paint:authorized-memberships:v3'): Promise<V3MembershipStorage> {
  const db = await openDB<Schema>(name, 1, {
    upgrade(database) {
      database.createObjectStore('memberships', { keyPath: 'id' });
      database.createObjectStore('assets', { keyPath: 'id' }).createIndex('room', 'roomId');
    },
  });
  return {
    async create(record, assets) {
      const tx = db.transaction(['memberships', 'assets'], 'readwrite');
      try {
        await tx.objectStore('memberships').add(record);
        for (const asset of assets) {
          if (asset.roomId !== record.id || asset.id !== record.id + ':' + asset.digest)
            throw new TypeError('Invalid staged room asset.');
          await tx.objectStore('assets').add(asset);
        }
        await tx.done;
      } catch (error) {
        try {
          tx.abort();
        } catch {
          // An IndexedDB request may already have aborted the transaction.
        }
        await tx.done.catch(() => {});
        throw error;
      }
    },
    async save(record) {
      await db.put('memberships', record);
    },
    get: (id) => db.get('memberships', id),
    list: () => db.getAll('memberships'),
    asset: (id, digest) => db.get('assets', id + ':' + digest),
    async complete(record) {
      if (!record.initialized || record.initialization || record.invitation)
        throw new TypeError('The membership has not been initialized.');
      const tx = db.transaction(['memberships', 'assets'], 'readwrite');
      await tx.objectStore('memberships').put(record);
      let cursor = await tx.objectStore('assets').index('room').openCursor(record.id);
      while (cursor) {
        await cursor.delete();
        cursor = await cursor.continue();
      }
      await tx.done;
    },
    async remove(id) {
      const tx = db.transaction(['memberships', 'assets'], 'readwrite');
      await tx.objectStore('memberships').delete(id);
      let cursor = await tx.objectStore('assets').index('room').openCursor(id);
      while (cursor) {
        await cursor.delete();
        cursor = await cursor.continue();
      }
      await tx.done;
    },
    close: () => db.close(),
  };
}
