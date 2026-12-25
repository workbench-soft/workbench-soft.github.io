import type { IDBPDatabase, IDBPTransaction, StoreNames } from 'idb';
import { SharedRoomFailure } from './room-api';
import type { CorrectionJournalSchema } from './room-v3-journal-types';
import { queueFits, queueRange, type NewQueuedStroke, type QueuedStroke } from './room-v3-queue-types';

type Stores = StoreNames<CorrectionJournalSchema>[];

/** Removes a stroke, and its document once no other stroke needs it. */
export async function releaseQueued<Names extends Stores>(
  tx: IDBPTransaction<CorrectionJournalSchema, Names, 'readwrite'>,
  { key, order, revision }: Pick<QueuedStroke, 'key' | 'order' | 'revision'>,
) {
  const queue = tx.objectStore('queue');
  await queue.delete([key, order]);
  const left = await queue.getAll(queueRange(key));
  if (!left.some((stroke) => stroke.revision === revision)) await tx.objectStore('queueBase').delete([key, revision]);
}

export function createQueueJournal(database: IDBPDatabase<CorrectionJournalSchema>, key: string) {
  return {
    /** True when a command may take a confirmed revision as its base. */
    async idle() {
      const tx = database.transaction(['queue', 'pending', 'generation'], 'readonly');
      const waiting =
        (await tx.objectStore('queue').count(queueRange(key))) +
        (await tx.objectStore('pending').count(key)) +
        (await tx.objectStore('generation').count(key));
      await tx.done;
      return waiting === 0;
    },
    readQueue: () => database.getAll('queue', queueRange(key)),
    queueBase: (revision: number) => database.get('queueBase', [key, revision]),
    /** Keeps a stroke behind the older ones. The room lock leaves one writing tab per member. */
    async addQueued(stroke: NewQueuedStroke, base: string): Promise<QueuedStroke> {
      const stores = ['queue', 'queueBase', 'pending', 'generation', 'checkpoint'] as const;
      const tx = database.transaction(stores, 'readwrite');
      try {
        const pending = await tx.objectStore('pending').get(key);
        const checkpoint = await tx.objectStore('checkpoint').get(key);
        if (
          pending?.rejected ||
          // A finished layer result has to land before a stroke on top of it.
          pending?.draft.version === 3 ||
          checkpoint?.epoch !== stroke.epoch ||
          checkpoint.revision < stroke.revision ||
          (await tx.objectStore('generation').get(key))
        )
          throw new SharedRoomFailure('conflict');
        const queue = await tx.objectStore('queue').getAll(queueRange(key));
        if (!queueFits(queue, stroke)) throw new SharedRoomFailure('storage');
        const entry = { ...stroke, key, order: (queue.at(-1)?.order ?? 0) + 1 };
        await tx.objectStore('queue').add(entry);
        await tx.objectStore('queueBase').put(base, [key, stroke.revision]);
        await tx.done;
        return entry;
      } catch (error) {
        try {
          tx.abort();
        } catch {}
        await tx.done.catch(() => {});
        // A full disk ends the transaction with an error of the browser.
        throw error instanceof SharedRoomFailure ? error : new SharedRoomFailure('storage');
      }
    },
    /** Moves a refused request back to the front, ahead of the strokes drawn after it. */
    async requeue(stroke: NewQueuedStroke, base: string): Promise<QueuedStroke> {
      const tx = database.transaction(['queue', 'queueBase', 'pending'], 'readwrite');
      const entry = await tx.objectStore('pending').get(key);
      if (!entry || entry.rejected || entry.receipt || entry.draft.commit.id !== stroke.id)
        throw new SharedRoomFailure('conflict');
      const [first] = await tx.objectStore('queue').getAll(queueRange(key), 1);
      const queued = { ...stroke, key, order: (first?.order ?? 1) - 1 };
      await tx.objectStore('pending').delete(key);
      await tx.objectStore('queue').add(queued);
      await tx.objectStore('queueBase').put(base, [key, stroke.revision]);
      await tx.done;
      return queued;
    },
    async removeQueued(stroke: QueuedStroke) {
      const tx = database.transaction(['queue', 'queueBase'], 'readwrite');
      await releaseQueued(tx, stroke);
      await tx.done;
    },
  };
}
