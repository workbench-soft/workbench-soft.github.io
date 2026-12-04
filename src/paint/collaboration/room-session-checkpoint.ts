import { SharedRoomFailure } from './room-api';
import type { StoredRoom } from './room-storage-types';
import type { RoomCacheOptions } from './room-session-cache-types';

export function createRoomCheckpoint(options: RoomCacheOptions, record: StoredRoom) {
  let tail = Promise.resolve(),
    writes = 0,
    saved = false,
    failed = false,
    uncached = false;
  let persisted = new Set<string>();
  const checkpoint = (removeId?: string) => {
    if (failed) return Promise.reject(new SharedRoomFailure('storage'));
    writes++;
    options.changed();
    const task = tail
      .then(async () => {
        if (failed) throw new SharedRoomFailure('storage');
        const snapshot = structuredClone(record);
        if (removeId) snapshot.pending = snapshot.pending.filter((entry) => entry.id !== removeId);
        snapshot.updatedAt = options.now();
        await options.storage.save(snapshot);
        if (removeId) record.pending = record.pending.filter((entry) => entry.id !== removeId);
        record.updatedAt = snapshot.updatedAt;
        persisted = new Set(snapshot.pending.map((entry) => entry.id));
        saved = true;
      })
      .catch(() => {
        if (!failed) {
          failed = true;
          record.rejected = 'storage';
          options.failed();
        }
        throw new SharedRoomFailure('storage');
      })
      .finally(() => {
        writes--;
        options.changed();
      });
    tail = task.catch(() => {});
    return task;
  };
  return {
    checkpoint,
    get localReady() {
      return saved && !writes && !failed && !uncached;
    },
    get failed() {
      return failed;
    },
    unrecorded() {
      uncached = true;
      options.changed();
    },
    persisted: (id: string) => persisted.has(id),
    async flush() {
      await tail;
      if (failed) throw new SharedRoomFailure('storage');
    },
  };
}
