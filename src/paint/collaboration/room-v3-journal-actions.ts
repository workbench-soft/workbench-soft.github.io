import type { IDBPDatabase } from 'idb';
import { SharedRoomFailure } from './room-api';
import { admitRoomV3Draft, type RoomV3CorrectionDraft, type RoomV3DraftIdentity } from './room-v3-draft';
import type { CorrectionJournalSchema } from './room-v3-journal-types';
import type { CorrectionHistoryMode } from './room-v3-history-types';
import { advanceCorrectionHistory } from './room-v3-history-advance';
import { readRoomV3State } from './room-v3-state';

export function createCorrectionJournalActions(
  database: IDBPDatabase<CorrectionJournalSchema>,
  key: string,
  identity: RoomV3DraftIdentity,
) {
  async function complete(id: string, supplied?: { epoch: number; revision: number }) {
      const tx = database.transaction(['pending', 'history', 'checkpoint'], 'readwrite');
      const pending = tx.objectStore('pending');
      const store = tx.objectStore('history');
      try {
        const entry = await pending.get(key);
        const saved = supplied ?? await tx.objectStore('checkpoint').get(key);
        if (!saved || !entry) throw new SharedRoomFailure('storage');
        const confirmed = supplied ?? readRoomV3State(saved, {
          ...identity, epoch: entry.draft.commit.epoch, revision: 0,
        });
        if (
          !entry?.receipt ||
          entry.receipt.id !== id ||
          entry.receipt.id !== entry.draft.commit.id ||
          entry.receipt.epoch !== entry.draft.commit.epoch ||
          entry.receipt.revision !== entry.draft.commit.expectedRevision + 1 ||
          confirmed.epoch !== entry.receipt.epoch ||
          confirmed.revision < entry.receipt.revision ||
          !Number.isSafeInteger(confirmed.revision)
        )
          throw new SharedRoomFailure('operation');
        const admission = admitRoomV3Draft(entry.draft, identity);
        const history = advanceCorrectionHistory(await store.get(key), admission, entry.mode ?? 'edit');
        await store.put(history, key);
        await pending.delete(key);
        await tx.done;
      } catch (error) {
        // Abort both writes if either fails. A receipt can be retried without
        // advancing the same local history step twice.
        try {
          tx.abort();
        } catch {}
        await tx.done.catch(() => {});
        throw error;
      }
  }
  return {
    history: () => database.get('history', key),
    async enqueue(raw: RoomV3CorrectionDraft, mode: CorrectionHistoryMode = 'edit') {
      const admission = admitRoomV3Draft(raw, identity);
      const tx = database.transaction(['pending', 'history'], 'readwrite');
      const pending = tx.objectStore('pending');
      try {
        if (await pending.get(key)) throw new SharedRoomFailure('conflict');
        // Check the inverse against the same durable history version that
        // will be advanced on confirmation. A second tab cannot race it.
        advanceCorrectionHistory(await tx.objectStore('history').get(key), admission, mode);
        await pending.add({ key, draft: admission.draft, mode });
        await tx.done;
      } catch (error) {
        await tx.done.catch(() => {});
        throw error;
      }
    },
    complete: (id: string, confirmed: { epoch: number; revision: number }) => complete(id, confirmed),
    completeSaved: (id: string) => complete(id),
  };
}
