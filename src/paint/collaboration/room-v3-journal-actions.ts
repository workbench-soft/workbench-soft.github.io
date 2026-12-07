import type { IDBPDatabase } from 'idb';
import { SharedRoomFailure } from './room-api';
import type { RoomV3DraftIdentity } from './room-v3-draft';
import { admitRoomV3Command, type RoomV3CommandDraft } from './room-v3-command-draft';
import { requireRasterReceiptCheckpoint } from './room-v3-raster-draft';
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
      const saved = supplied ?? (await tx.objectStore('checkpoint').get(key));
      if (!saved || !entry) throw new SharedRoomFailure('storage');
      const confirmed =
        supplied ??
        readRoomV3State(saved, {
          ...identity,
          epoch: entry.draft.commit.epoch,
          revision: 0,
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
      const admission = admitRoomV3Command(entry.draft, identity);
      if (admission.kind === 'correction') {
        const history = advanceCorrectionHistory(await store.get(key), admission.value, entry.mode ?? 'edit');
        await store.put(history, key);
      } else {
        if (entry.mode !== undefined || supplied) throw new SharedRoomFailure('operation');
        requireRasterReceiptCheckpoint(saved, identity, admission.value.operation, entry.receipt.revision);
      }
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
    async enqueue(raw: RoomV3CommandDraft, mode?: CorrectionHistoryMode) {
      const admission = admitRoomV3Command(raw, identity);
      const tx = database.transaction(['pending', 'history'], 'readwrite');
      const pending = tx.objectStore('pending');
      try {
        if (await pending.get(key)) throw new SharedRoomFailure('conflict');
        // Check the inverse against the same durable history version that
        // will be advanced on confirmation. A second tab cannot race it.
        if (admission.kind === 'correction') {
          advanceCorrectionHistory(await tx.objectStore('history').get(key), admission.value, mode ?? 'edit');
          await pending.add({ key, draft: admission.value.draft, mode: mode ?? 'edit' });
        } else {
          if (mode !== undefined) throw new SharedRoomFailure('operation');
          await pending.add({ key, draft: admission.value.draft });
        }
        await tx.done;
      } catch (error) {
        try {
          tx.abort();
        } catch {}
        await tx.done.catch(() => {});
        throw error;
      }
    },
    complete: (id: string, confirmed: { epoch: number; revision: number }) => complete(id, confirmed),
    completeSaved: (id: string) => complete(id),
  };
}
