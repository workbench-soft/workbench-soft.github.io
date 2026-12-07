import { openDB, type DBSchema } from 'idb';
import { SharedRoomFailure } from './room-api';
import {
  admitRoomV3Draft,
  roomV3DraftKey,
  type RoomV3CorrectionDraft,
  type RoomV3DraftIdentity,
} from './room-v3-draft';

type JournalEntry = {
  key: string;
  draft: RoomV3CorrectionDraft;
  receipt?: { id: string; epoch: number; revision: number };
};
interface Schema extends DBSchema {
  pending: { key: string; value: JournalEntry };
}

// Separate database: legacy room enumeration and recovery cannot accidentally
// open a new-format correction draft. A single pending request per identity
// blocks competing writers across tabs until reconciliation.
export async function openRoomV3Journal(identity: RoomV3DraftIdentity, name = 'paint:correction-outbox:v3') {
  const key = roomV3DraftKey(identity);
  const database = await openDB<Schema>(name, 1, {
    upgrade(db) {
      db.createObjectStore('pending', { keyPath: 'key' });
    },
  });
  return {
    async read() {
      const entry = await database.get('pending', key);
      if (entry) admitRoomV3Draft(entry.draft, identity);
      return entry;
    },
    async enqueue(raw: RoomV3CorrectionDraft) {
      const { draft } = admitRoomV3Draft(raw, identity);
      const tx = database.transaction('pending', 'readwrite');
      if (await tx.store.get(key)) {
        await tx.done;
        throw new SharedRoomFailure('conflict');
      }
      await tx.store.add({ key, draft });
      await tx.done;
    },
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
      await tx.store.put({ ...entry, receipt: structuredClone(receipt) });
      await tx.done;
    },
    // Only call after the confirmed room checkpoint was durably persisted.
    async complete(id: string, confirmed: { epoch: number; revision: number }) {
      const tx = database.transaction('pending', 'readwrite');
      const entry = await tx.store.get(key);
      if (
        !entry?.receipt ||
        entry.receipt.id !== id ||
        confirmed.epoch !== entry.receipt.epoch ||
        confirmed.revision < entry.receipt.revision ||
        !Number.isSafeInteger(confirmed.revision)
      ) {
        await tx.done;
        throw new SharedRoomFailure('operation');
      }
      await tx.store.delete(key);
      await tx.done;
    },
    close: () => database.close(),
  };
}
