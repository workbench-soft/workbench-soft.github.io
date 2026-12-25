import type { IDBPDatabase } from 'idb';
import { SharedRoomFailure } from './room-api';
import type { RoomV3DraftIdentity } from './room-v3-draft';
import { admitRoomV3Command, type RoomV3CommandDraft } from './room-v3-command-draft';
import { historyStores, type CorrectionJournalSchema, type JournalEntry } from './room-v3-journal-types';
import type { CorrectionHistoryMode } from './room-v3-history-types';
import type { RasterHistoryPatch } from './room-v3-raster-history-types';
import { advanceCombinedHistory } from './room-v3-combined-history-advance';
import { queueRange, type QueuedStroke } from './room-v3-queue-types';
import { releaseQueued } from './room-v3-queue-journal';
import { createJournalCompletion } from './room-v3-journal-complete';

export function createCorrectionJournalActions(
  database: IDBPDatabase<CorrectionJournalSchema>,
  key: string,
  identity: RoomV3DraftIdentity,
) {
  const complete = createJournalCompletion(database, key, identity);
  return {
    history: () => database.get('history', key),
    async histories() {
      const tx = database.transaction(historyStores, 'readonly');
      const correction = await tx.objectStore('history').get(key);
      const raster = await tx.objectStore('rasterHistory').get(key);
      const layers = await tx.objectStore('layerHistory').get(key);
      await tx.done;
      return { correction, raster, layers };
    },
    /** Saves the exact request before it is sent. A queued stroke leaves the queue in the same step. */
    async enqueue(
      raw: RoomV3CommandDraft,
      mode?: CorrectionHistoryMode,
      rasterBefore?: RasterHistoryPatch,
      queued?: QueuedStroke,
    ) {
      const admission = admitRoomV3Command(raw, identity);
      const tx = database.transaction(
        ['pending', 'generation', 'checkpoint', 'queue', 'queueBase', ...historyStores],
        'readwrite',
      );
      const pending = tx.objectStore('pending');
      try {
        const checkpoint = await tx.objectStore('checkpoint').get(key);
        if (
          (await pending.get(key)) ||
          (await tx.objectStore('generation').get(key)) ||
          (!queued && (await tx.objectStore('queue').count(queueRange(key)))) ||
          (checkpoint && checkpoint.epoch !== admission.value.draft.commit.epoch)
        )
          throw new SharedRoomFailure('conflict');
        const history = {
          correction: await tx.objectStore('history').get(key),
          raster: await tx.objectStore('rasterHistory').get(key),
          layers: await tx.objectStore('layerHistory').get(key),
        };
        advanceCombinedHistory(history, admission, mode, rasterBefore);
        const entry: JournalEntry = { key, draft: admission.value.draft };
        if (mode !== undefined) entry.mode = mode;
        if (rasterBefore !== undefined) entry.rasterBefore = structuredClone(rasterBefore);
        await pending.add(entry);
        if (queued) await releaseQueued(tx, queued);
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
