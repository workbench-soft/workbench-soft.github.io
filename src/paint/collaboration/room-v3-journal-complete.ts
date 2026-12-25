import type { IDBPDatabase } from 'idb';
import { SharedRoomFailure } from './room-api';
import type { RoomV3DraftIdentity } from './room-v3-draft';
import { historyStores, type CorrectionJournalSchema } from './room-v3-journal-types';
import { requireLayerReceiptCheckpoint } from './room-v3-layer-draft';
import { admitRoomV3Command } from './room-v3-command-draft';
import { requireRasterReceiptCheckpoint } from './room-v3-raster-draft';
import { advanceCombinedHistory } from './room-v3-combined-history-advance';
import { readRoomV3State } from './room-v3-state';

export function createJournalCompletion(
  database: IDBPDatabase<CorrectionJournalSchema>,
  key: string,
  identity: RoomV3DraftIdentity,
) {
  return async (id: string, supplied?: { epoch: number; revision: number }) => {
    const tx = database.transaction(['pending', 'checkpoint', ...historyStores], 'readwrite');
    const pending = tx.objectStore('pending');
    const store = tx.objectStore('history');
    const raster = tx.objectStore('rasterHistory');
    const layers = tx.objectStore('layerHistory');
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
      const { revision } = entry.receipt;
      if (admission.kind !== 'correction' && supplied) throw new SharedRoomFailure('operation');
      if (admission.kind === 'raster')
        requireRasterReceiptCheckpoint(saved, identity, admission.value.operation, revision);
      if (admission.kind === 'layer') requireLayerReceiptCheckpoint(saved, identity, admission.value.draft, revision);
      const next = advanceCombinedHistory(
        { correction: await store.get(key), raster: await raster.get(key), layers: await layers.get(key) },
        admission,
        entry.mode,
        entry.rasterBefore,
      );
      if (next.correction) await store.put(next.correction, key);
      if (next.raster) await raster.put(next.raster, key);
      if (next.layers) await layers.put(next.layers, key);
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
  };
}
