import { progressBackupCopy } from './progress-backup-copy.ts';
import type { VerifiedCredits } from '../shared/machine-verified-credit-ledger.ts';
import { deviceCredits } from './personal-progress-credit-import.ts';
import { currentMissionProgressIdentity } from '../shared/machine-mission-progress.ts';
import { completed, result } from './outbox-idb.ts';
import {
  campaignWins,
  decodeDeviceCompletion,
  deviceCompletion,
  type DeviceCompletion,
} from './personal-progress-record.ts';
import { MISSIONS, META, PENDING_PROGRESS, writeCompletions } from './personal-progress-write.ts';
import { MIGRATED, migratePersonalProgress } from './personal-progress-migration.ts';

export const PROGRESS_DB = 'kinetic-personal-progress-v1';

export async function openPersonalProgress(factory: IDBFactory = indexedDB) {
  const request = factory.open(PROGRESS_DB, 1);
  request.addEventListener('upgradeneeded', () => {
    request.result.createObjectStore(MISSIONS, { keyPath: 'level' });
    request.result.createObjectStore(META);
  });
  const db = await result(request);
  db.addEventListener('versionchange', () => db.close());
  return new PersonalProgressStorage(db);
}

export class PersonalProgressStorage {
  constructor(private readonly db: IDBDatabase) {}

  migrate(raw: string | null) {
    return migratePersonalProgress(this.db, raw);
  }

  async record(level: number) {
    const entry = deviceCompletion(level, 'observed-device');
    const identity = await currentMissionProgressIdentity(level);
    if (identity) entry.versions = [{ identity, source: 'observed-device' }];
    await writeCompletions(this.db, [entry]);
  }

  importCredits(value: VerifiedCredits) {
    return writeCompletions(this.db, deviceCredits(value));
  }

  merge(entries: DeviceCompletion[], finishImport = false) {
    return writeCompletions(this.db, entries, finishImport);
  }

  async count() {
    return (await this.list()).length;
  }
  async campaignLevels() {
    return campaignWins(await result(this.db.transaction(MISSIONS).objectStore(MISSIONS).getAll()));
  }

  async list(): Promise<DeviceCompletion[]> {
    return (await result(this.db.transaction(MISSIONS).objectStore(MISSIONS).getAll())).map(decodeDeviceCompletion);
  }

  pending() {
    return result(this.db.transaction(META).objectStore(META).get(PENDING_PROGRESS));
  }

  async stageImport(value: unknown) {
    const tx = this.db.transaction(META, 'readwrite');
    const done = completed(tx);
    const store = tx.objectStore(META);
    const request = store.get(PENDING_PROGRESS);
    let failure: unknown;
    request.addEventListener('success', () => {
      try {
        if (request.result !== undefined && JSON.stringify(request.result) !== JSON.stringify(value))
          throw Error(progressBackupCopy().pendingImport);
        store.put(value, PENDING_PROGRESS);
      } catch (error) {
        failure = error;
        tx.abort();
      }
    });
    try {
      await done;
    } catch (error) {
      throw failure ?? error;
    }
  }

  async clear() {
    const tx = this.db.transaction([MISSIONS, META], 'readwrite');
    const done = completed(tx);
    tx.objectStore(MISSIONS).clear();
    tx.objectStore(META).clear();
    tx.objectStore(META).put(true, MIGRATED);
    await done;
  }

  close() {
    this.db.close();
  }
}
