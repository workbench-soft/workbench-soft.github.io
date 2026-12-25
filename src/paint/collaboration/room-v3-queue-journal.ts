import type { IDBPDatabase, IDBPTransaction } from 'idb';
import { SharedRoomFailure } from './room-api';
import type { CorrectionJournalSchema } from './room-v3-journal-types';
import { queueFits, queueRange, type NewQueuedStroke, type QueuedStroke } from './room-v3-queue-types';

type Stores = ('queue' | 'queueBase' | 'pending' | 'generation' | 'checkpoint')[];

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
    async removeQueued(stroke: QueuedStroke) {
      const tx = database.transaction(['queue', 'queueBase'], 'readwrite');
      await releaseQueued(tx, stroke);
      await tx.done;
    },
  };
}
