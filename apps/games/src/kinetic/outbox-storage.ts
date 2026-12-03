import { decodePending, outboxKey, type PendingEdit } from './outbox-record.ts';

const DATABASE = 'kinetic-outbox-v1';
const STORE = 'pending';

function completed(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.addEventListener('complete', () => resolve(), { once: true });
    transaction.addEventListener('abort', () => reject(transaction.error ?? new Error('Outbox write aborted')), {
      once: true,
    });
  });
}

function result<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.addEventListener('success', () => resolve(request.result), { once: true });
    request.addEventListener('error', () => reject(request.error), { once: true });
  });
}

export async function openOutbox(factory: IDBFactory = indexedDB) {
  const request = factory.open(DATABASE, 1);
  request.addEventListener('upgradeneeded', () => request.result.createObjectStore(STORE), { once: true });
  const db = await result(request);
  db.addEventListener('versionchange', () => db.close());
  return new OutboxStorage(db);
}

export class OutboxStorage {
  constructor(private readonly db: IDBDatabase) {}

  async read(room: string, actor: string) {
    const key = outboxKey(room, actor);
    const transaction = this.db.transaction(STORE, 'readonly');
    const record = decodePending(await result(transaction.objectStore(STORE).get(key)));
    if (record && (record.room !== room || record.participantId !== actor)) throw new Error('Outbox identity mismatch');
    return record;
  }

  async stage(entry: PendingEdit): Promise<boolean> {
    const record = decodePending(entry)!;
    const key = outboxKey(record.room, record.participantId);
    const transaction = this.db.transaction(STORE, 'readwrite');
    const done = completed(transaction);
    const store = transaction.objectStore(STORE);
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

  async settle(room: string, actor: string, commandId: string): Promise<boolean> {
    const key = outboxKey(room, actor);
    const transaction = this.db.transaction(STORE, 'readwrite');
    const done = completed(transaction);
    const store = transaction.objectStore(STORE);
    const existing = store.get(key);
    let removed = false;
    existing.addEventListener('success', () => {
      try {
        const entry = decodePending(existing.result);
        if (entry?.command.commandId !== commandId || entry.room !== room || entry.participantId !== actor) return;
        store.delete(key);
        removed = true;
      } catch {
        // Retain unreadable records for recovery rather than silently deleting them.
      }
    });
    await done;
    return removed;
  }

  close() {
    this.db.close();
  }
}
