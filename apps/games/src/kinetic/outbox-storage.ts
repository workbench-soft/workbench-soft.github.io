import { decodePending, outboxKey, type PendingEdit } from './outbox-record.ts';
import { completed, result, openOutboxDatabase, PENDING, REJECTED, IDENTITY } from './outbox-idb.ts';
import { decodeRejected, rejectedEdit } from './rejected-edit.ts';
import type { EditAck, EditReject } from '../shared/machine-edit-envelope.ts';
import {
  appendQueue,
  decodeQueue,
  encodeQueue,
  settleQueue,
  type DraftCause,
  type QueueDraft,
} from './outbox-queue.ts';

export async function openOutbox(factory: IDBFactory = indexedDB) {
  return new OutboxStorage(await openOutboxDatabase(factory));
}

type Change = { queue: PendingEdit[]; drafts?: QueueDraft[] };
const foreign = (queue: PendingEdit[], room: string, actor: string) =>
  queue.some((entry) => entry.room !== room || entry.participantId !== actor);

export class OutboxStorage {
  constructor(private readonly db: IDBDatabase) {}

  /** The command at the head of the queue, the only one that may be in flight. */
  async read(room: string, actor: string) {
    return (await this.readQueue(room, actor))[0];
  }

  /** Every waiting command in send order. A record from a single-command build reads as a queue of one. */
  async readQueue(room: string, actor: string): Promise<PendingEdit[]> {
    const key = outboxKey(room, actor);
    const transaction = this.db.transaction(PENDING, 'readonly');
    const queue = decodeQueue(await result(transaction.objectStore(PENDING).get(key)));
    if (foreign(queue, room, actor)) throw new Error('Outbox identity mismatch');
    return queue;
  }

  /** Appends `entry` only when the stored queue still holds exactly the commands in `after`. */
  async stage(entry: PendingEdit, after: readonly string[] = []): Promise<boolean> {
    const record = decodePending(entry)!;
    return this.change(record.room, record.participantId, (queue) => {
      const next = appendQueue(queue, record, after);
      return next && { queue: next };
    });
  }

  async settle(room: string, actor: string, commandId: string, answer?: EditAck | EditReject, cause?: DraftCause) {
    return this.change(room, actor, (queue) => settleQueue(queue, commandId, answer, cause));
  }

  private async change(room: string, actor: string, apply: (queue: PendingEdit[]) => Change | undefined) {
    const key = outboxKey(room, actor);
    const transaction = this.db.transaction([PENDING, REJECTED], 'readwrite');
    const done = completed(transaction);
    const store = transaction.objectStore(PENDING);
    const existing = store.get(key);
    let changed = false;
    existing.addEventListener('success', () => {
      try {
        const queue = decodeQueue(existing.result);
        const next = foreign(queue, room, actor) ? undefined : apply(queue);
        if (!next) return;
        const drafts = (next.drafts ?? []).map(({ entry, receipt, cause }) => rejectedEdit(entry, receipt, cause));
        for (const draft of drafts)
          transaction.objectStore(REJECTED).put(draft, key + ':' + draft.entry.command.commandId);
        const saved = encodeQueue(next.queue);
        if (saved) store.put(saved, key);
        else store.delete(key);
        changed = true;
      } catch {
        // Retain unreadable records for recovery rather than silently deleting them.
      }
    });
    await done;
    return changed;
  }

  async readRejected(room: string, actor: string) {
    const identity = outboxKey(room, actor);
    const store = this.db.transaction(REJECTED, 'readonly').objectStore(REJECTED);
    const records = await result(store.index(IDENTITY).getAll(identity));
    return records.map((record) => decodeRejected(record, identity));
  }

  close() {
    this.db.close();
  }
}
