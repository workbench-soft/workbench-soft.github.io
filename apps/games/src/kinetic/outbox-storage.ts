import { decodePending, outboxKey, type PendingEdit } from './outbox-record.ts';

import { completed, result, openOutboxDatabase, PENDING, REJECTED, IDENTITY } from './outbox-idb.ts';
import { decodeRejected, rejectedEdit } from './rejected-edit.ts';
import type { EditReject } from '../shared/machine-edit-envelope.ts';

export async function openOutbox(factory: IDBFactory = indexedDB) {
  return new OutboxStorage(await openOutboxDatabase(factory));
}

export class OutboxStorage {
  constructor(private readonly db: IDBDatabase) {}

  async read(room: string, actor: string) {
    const key = outboxKey(room, actor);
    const transaction = this.db.transaction(PENDING, 'readonly');
    const record = decodePending(await result(transaction.objectStore(PENDING).get(key)));
    if (record && (record.room !== room || record.participantId !== actor)) throw new Error('Outbox identity mismatch');
    return record;
  }

  async stage(entry: PendingEdit): Promise<boolean> {
    const record = decodePending(entry)!;
    const key = outboxKey(record.room, record.participantId);
    const transaction = this.db.transaction(PENDING, 'readwrite');
    const done = completed(transaction);
    const store = transaction.objectStore(PENDING);
    const existing = store.get(key);
    let inserted = false;
    existing.addEventListener('success', () => {
      if (existing.result !== undefined) return;
      store.add(record, key);
      inserted = true;
    });
    await done;
    return inserted;
  }

  async settle(room: string, actor: string, commandId: string, rejection?: EditReject): Promise<boolean> {
    const key = outboxKey(room, actor);
    const transaction = this.db.transaction(rejection ? [PENDING, REJECTED] : PENDING, 'readwrite');
    const done = completed(transaction);
    const store = transaction.objectStore(PENDING);
    const existing = store.get(key);
    let removed = false;
    existing.addEventListener('success', () => {
      try {
        const entry = decodePending(existing.result);
        if (entry?.command.commandId !== commandId || entry.room !== room || entry.participantId !== actor) return;
        if (rejection) {
          const draft = rejectedEdit(entry, rejection);
          transaction.objectStore(REJECTED).put(draft, key + ':' + commandId);
        }
        store.delete(key);
        removed = true;
      } catch {
        // Retain unreadable records for recovery rather than silently deleting them.
      }
    });
    await done;
    return removed;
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
