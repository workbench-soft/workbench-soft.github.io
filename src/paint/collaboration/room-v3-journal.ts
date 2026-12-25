import { openDB } from 'idb';
import { SharedRoomFailure } from './room-api';
import { roomV3DraftKey, type RoomV3DraftIdentity } from './room-v3-draft';
import { admitRoomV3Command } from './room-v3-command-draft';

import { historyStores, type CorrectionJournalSchema, type JournalEntry } from './room-v3-journal-types';
import { createCorrectionJournalActions } from './room-v3-journal-actions';
import { createCorrectionCheckpoints } from './room-v3-checkpoints';
import { createGenerationJournal } from './room-v3-generation-journal';
import { createRejectedDraftActions } from './room-v3-rejected-draft';

// Separate database: legacy room enumeration and recovery cannot accidentally
// open a new-format correction draft. A single pending request per identity
// blocks competing writers across tabs until reconciliation.
export async function openRoomV3Journal(identity: RoomV3DraftIdentity, name = 'paint:correction-outbox:v3') {
  const key = roomV3DraftKey(identity);
  const database = await openDB<CorrectionJournalSchema>(name, 6, {
    upgrade(db, previous) {
      if (previous < 1) db.createObjectStore('pending', { keyPath: 'key' });
      if (previous < 2) db.createObjectStore('history');
      if (previous < 3) db.createObjectStore('checkpoint');
      if (previous < 4) db.createObjectStore('rasterHistory');
      if (previous < 5) db.createObjectStore('generation');
      if (previous < 6) db.createObjectStore('layerHistory');
    },
  });
  return {
    async read() {
      const entry = await database.get('pending', key);
      if (entry) admitRoomV3Command(entry.draft, identity);
      return entry;
    },
    ...createGenerationJournal(database, key, identity),
    ...createCorrectionJournalActions(database, key, identity),
    ...createCorrectionCheckpoints(database, key, identity),
    ...createRejectedDraftActions(database, key, identity),
    async acknowledge(receipt: NonNullable<JournalEntry['receipt']>) {
      const tx = database.transaction('pending', 'readwrite');
      const entry = await tx.store.get(key);
      if (
        !entry ||
        receipt.id !== entry.draft.commit.id ||
        receipt.epoch !== entry.draft.commit.epoch ||
        receipt.revision !== entry.draft.commit.expectedRevision + 1
      ) {
        await tx.done;
        throw new SharedRoomFailure('operation');
      }
      const { rejected: _rejected, ...accepted } = entry;
      await tx.store.put({ ...accepted, receipt: structuredClone(receipt) });
      await tx.done;
    },
    async recoverySummary() {
      const tx = database.transaction(['pending', 'checkpoint', 'generation'], 'readonly');
      const entry = await tx.objectStore('pending').get(key);
      const pending = Number(!!entry) + Number(!!(await tx.objectStore('generation').get(key)));
      const checkpoint = await tx.objectStore('checkpoint').count(key);
      await tx.done;
      return { pending, checkpoint: checkpoint === 1, rejected: entry?.rejected === true && !entry.receipt };
    },
    async forget() {
      const stores = ['pending', 'checkpoint', 'generation', ...historyStores] as const;
      const tx = database.transaction(stores, 'readwrite');
      for (const name of stores) await tx.objectStore(name).delete(key);
      await tx.done;
    },
    close: () => database.close(),
  };
}
