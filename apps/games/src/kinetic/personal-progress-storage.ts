import { completed, result } from './outbox-idb.ts';
import { deviceCompletion, migrateDeviceHistory, type DeviceCompletion } from './personal-progress-record.ts';

export const PROGRESS_DB = 'kinetic-personal-progress-v1';
const MISSIONS = 'missions';
const META = 'metadata';
const MIGRATED = 'legacy-import-v1';

export async function openPersonalProgress(factory: IDBFactory = indexedDB) {
  const request = factory.open(PROGRESS_DB, 1);
  request.addEventListener('upgradeneeded', () => {
    const db = request.result;
    db.createObjectStore(MISSIONS, { keyPath: 'level' });
    db.createObjectStore(META);
  });
  const db = await result(request);
  db.addEventListener('versionchange', () => db.close());
  return new PersonalProgressStorage(db);
}

export class PersonalProgressStorage {
  constructor(private readonly db: IDBDatabase) {}

  async migrate(raw: string | null) {
    const transaction = this.db.transaction([MISSIONS, META], 'readwrite');
    const done = completed(transaction);
    const meta = transaction.objectStore(META);
    const missions = transaction.objectStore(MISSIONS);
    let migrationError: unknown;
    const marker = meta.get(MIGRATED);
    marker.addEventListener('success', () => {
      if (marker.result === true) return;
      try {
        for (const entry of migrateDeviceHistory(raw)) missions.put(entry);
        meta.put(raw, 'legacy-backup-v1');
        meta.put(true, MIGRATED);
      } catch (error) {
        migrationError = error;
        transaction.abort();
      }
    });
    try {
      await done;
    } catch (error) {
      throw migrationError ?? error;
    }
  }

  async record(level: number) {
    const entry = deviceCompletion(level, 'observed-device');
    const transaction = this.db.transaction(MISSIONS, 'readwrite');
    const done = completed(transaction);
    const store = transaction.objectStore(MISSIONS);
    const existing = store.get(level);
    existing.addEventListener('success', () => {
      if (existing.result === undefined) store.add(entry);
    });
    await done;
  }

  async importCredits(levels: number[]) {
    const entries = levels.map((level) => deviceCompletion(level, 'room-credit'));
    const transaction = this.db.transaction(MISSIONS, 'readwrite');
    const done = completed(transaction);
    const store = transaction.objectStore(MISSIONS);
    for (const entry of entries) store.put(entry);
    await done;
  }

  count() {
    return result(this.db.transaction(MISSIONS, 'readonly').objectStore(MISSIONS).count());
  }

  async list(): Promise<DeviceCompletion[]> {
    return result(this.db.transaction(MISSIONS, 'readonly').objectStore(MISSIONS).getAll());
  }

  close() {
    this.db.close();
  }
}
