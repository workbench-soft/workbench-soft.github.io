import { completed, result } from './outbox-idb.ts';
import { AUTOSAVE_LIMIT, decodeAutosave, publicAutosaveRoom, type Autosave } from './autosave-record.ts';
import { localBackupCopy } from './local-backup-copy.ts';

const DB = 'kinetic-autosave-v1';
const STORE = 'workshops';

export async function openAutosaves(factory: IDBFactory = indexedDB) {
  const request = factory.open(DB, 1);
  request.addEventListener('upgradeneeded', () => request.result.createObjectStore(STORE, { keyPath: 'room' }));
  const db = await result(request);
  db.addEventListener('versionchange', () => db.close());
  return new AutosaveStorage(db);
}

export class AutosaveStorage {
  constructor(private readonly db: IDBDatabase) {}

  async read(room: string) {
    if (!publicAutosaveRoom(room)) return;
    const value = await result(this.db.transaction(STORE, 'readonly').objectStore(STORE).get(room));
    return value === undefined ? undefined : decodeAutosave(value);
  }

  async write(value: Autosave) {
    const entry = decodeAutosave(value);
    const tx = this.db.transaction(STORE, 'readwrite');
    const done = completed(tx);
    const store = tx.objectStore(STORE);
    const request = store.getAll();
    request.addEventListener('success', () => {
      try {
        const all = (request.result as unknown[]).map(decodeAutosave);
        const previous = all.find((item) => item.room === entry.room);
        if (previous && previous.rev >= entry.rev) return;
        const next = [entry, ...all.filter((item) => item.room !== entry.room)];
        const ordered = next.toSorted((a, b) => b.backup.savedAt - a.backup.savedAt);
        for (const item of ordered.slice(AUTOSAVE_LIMIT)) store.delete(item.room);
        if (ordered.slice(0, AUTOSAVE_LIMIT).includes(entry)) store.put(entry);
      } catch {
        tx.abort();
      }
    });
    await done;
  }

  async remove(room: string) {
    if (!publicAutosaveRoom(room)) throw new Error(localBackupCopy().invalidAutosaveRoom);
    const tx = this.db.transaction(STORE, 'readwrite');
    const done = completed(tx);
    tx.objectStore(STORE).delete(room);
    await done;
  }

  close() {
    this.db.close();
  }
}
