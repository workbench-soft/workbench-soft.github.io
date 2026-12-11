import { completed, result } from './outbox-idb.ts';
import { decodeBackup, type BlueprintBackup } from '../shared/machine-blueprint-backup.ts';
import { isCommandId } from '../shared/machine-edit-envelope.ts';
import { localBackupCopy } from './local-backup-copy.ts';

const DB = 'kinetic-blueprint-backups-v1';
const STORE = 'backups';
const LIMIT = 64;
export type SavedBackup = { id: string; backup: BlueprintBackup };

export async function openBackups(factory: IDBFactory = indexedDB) {
  const request = factory.open(DB, 1);
  request.addEventListener('upgradeneeded', () => request.result.createObjectStore(STORE, { keyPath: 'id' }));
  const db = await result(request);
  db.addEventListener('versionchange', () => db.close());
  return new BackupStorage(db);
}

export class BackupStorage {
  constructor(private readonly db: IDBDatabase) {}

  async list(): Promise<SavedBackup[]> {
    const records = await result(this.db.transaction(STORE, 'readonly').objectStore(STORE).getAll());
    return records
      .map((record) => {
        if (!isCommandId(record?.id)) throw new Error(localBackupCopy().invalidId);
        return { id: record.id, backup: decodeBackup(record.backup) };
      })
      .toSorted((a, b) => b.backup.savedAt - a.backup.savedAt);
  }

  async add(value: BlueprintBackup) {
    const entry = { id: crypto.randomUUID(), backup: decodeBackup(value) };
    const tx = this.db.transaction(STORE, 'readwrite');
    const done = completed(tx);
    const store = tx.objectStore(STORE);
    const count = store.count();
    let full = false;
    count.addEventListener('success', () => {
      if (count.result >= LIMIT) {
        full = true;
        tx.abort();
      } else store.add(entry);
    });
    try {
      await done;
    } catch (error) {
      if (full) throw new Error(localBackupCopy().limit, { cause: error });
      throw error;
    }
    return entry;
  }

  async remove(id: string) {
    if (!isCommandId(id)) throw new Error(localBackupCopy().invalidId);
    const tx = this.db.transaction(STORE, 'readwrite');
    const done = completed(tx);
    tx.objectStore(STORE).delete(id);
    await done;
  }

  close() {
    this.db.close();
  }
}
