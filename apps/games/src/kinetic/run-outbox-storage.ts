import { completed, result } from './outbox-idb.ts';
import { decodePendingRun, runOutboxKey, type PendingRun } from './run-outbox-record.ts';

const DATABASE = 'kinetic-run-outbox-v1',
  STORE = 'pending';
export async function openRunOutbox(factory: IDBFactory = indexedDB) {
  const request = factory.open(DATABASE, 1);
  request.addEventListener('upgradeneeded', () => request.result.createObjectStore(STORE));
  const db = await result(request);
  db.addEventListener('versionchange', () => db.close());
  return new RunOutboxStorage(db);
}

export class RunOutboxStorage {
  constructor(private readonly db: IDBDatabase) {}
  async read(room: string, actor: string) {
    const entry = decodePendingRun(
      await result(this.db.transaction(STORE).objectStore(STORE).get(runOutboxKey(room, actor))),
    );
    if (entry && (entry.room !== room || entry.actor !== actor)) throw Error('Run command identity mismatch');
    return entry;
  }
  async stage(value: PendingRun) {
    const entry = decodePendingRun(value)!,
      key = runOutboxKey(entry.room, entry.actor);
    const tx = this.db.transaction(STORE, 'readwrite'),
      done = completed(tx),
      store = tx.objectStore(STORE);
    const request = store.get(key);
    let inserted = false;
    request.addEventListener('success', () => {
      if (request.result !== undefined) return;
      store.add(entry, key);
      inserted = true;
    });
    await done;
    return inserted;
  }
  async settle(entry: PendingRun) {
    const key = runOutboxKey(entry.room, entry.actor);
    const tx = this.db.transaction(STORE, 'readwrite'),
      done = completed(tx),
      store = tx.objectStore(STORE);
    const request = store.get(key);
    request.addEventListener('success', () => {
      try {
        if (decodePendingRun(request.result)?.command.commandId === entry.command.commandId) store.delete(key);
      } catch {
        /* Keep unreadable records for recovery. */
      }
    });
    await done;
    const remaining = await this.read(entry.room, entry.actor);
    if (remaining?.command.commandId === entry.command.commandId) throw Error('Run command could not be settled');
    return remaining;
  }
  close() {
    this.db.close();
  }
}
