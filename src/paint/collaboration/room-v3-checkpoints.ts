import type { IDBPDatabase } from 'idb';
import { SharedRoomFailure } from './room-api';
import type { RoomV3DraftIdentity } from './room-v3-draft';
import { historyStores, type CorrectionJournalSchema } from './room-v3-journal-types';
import { requireGenerationHandoff } from './room-v3-generation-handoff';
import { readRoomV3State, type RoomV3State } from './room-v3-state';

export function createCorrectionCheckpoints(
  database: IDBPDatabase<CorrectionJournalSchema>,
  key: string,
  identity: RoomV3DraftIdentity,
) {
  return {
    async latestCheckpoint() {
      const raw = await database.get('checkpoint', key);
      return raw === undefined
        ? undefined
        : readRoomV3State(raw, { ...identity, epoch: raw.epoch, revision: 0 }, undefined, true);
    },
    async checkpoint(epoch: number) {
      const raw = await database.get('checkpoint', key);
      return raw === undefined ? undefined : readRoomV3State(raw, { ...identity, epoch, revision: 0 });
    },
    async cachedCheckpoint(epoch: number) {
      const raw = await database.get('checkpoint', key);
      return raw === undefined ? undefined : readRoomV3State(raw, { ...identity, epoch, revision: 0 }, undefined, true);
    },
    async saveCheckpoint(raw: RoomV3State) {
      const state = readRoomV3State(raw, { ...identity, epoch: raw.epoch, revision: 0 });
      // Presence is ephemeral and does not belong in the recovery checkpoint.
      const snapshot = { ...state, participants: [] };
      const tx = database.transaction(['checkpoint', 'generation', 'pending', 'queue', ...historyStores], 'readwrite');
      const store = tx.objectStore('checkpoint');
      try {
        const previous = await store.get(key);
        if (
          previous &&
          (previous.epoch > snapshot.epoch ||
            previous.revision > snapshot.revision ||
            (previous.revision === snapshot.revision && previous.update !== snapshot.update))
        )
          throw new SharedRoomFailure('conflict');
        if (previous && previous.epoch < snapshot.epoch) {
          await requireGenerationHandoff(tx, key, identity, previous, snapshot);
        }
        await store.put(snapshot, key);
        await tx.done;
      } catch (error) {
        try {
          tx.abort();
        } catch {}
        await tx.done.catch(() => {});
        throw error;
      }
    },
  };
}
