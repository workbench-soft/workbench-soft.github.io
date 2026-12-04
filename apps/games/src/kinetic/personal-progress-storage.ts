import { decodeCampaign, type CampaignLedger } from '../shared/machine-campaign-ledger.ts';
import { currentMissionProgressIdentity } from '../shared/machine-mission-progress.ts';
import { completed, result } from './outbox-idb.ts';
import { decodeDeviceCompletion, deviceCompletion, type DeviceCompletion } from './personal-progress-record.ts';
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

  importCredits(value: CampaignLedger) {
    const ledger = decodeCampaign(value);
    return writeCompletions(
      this.db,
      ledger.completed.map((level) => {
        const entry = deviceCompletion(level, 'room-credit');
        const identity = ledger.identities?.find((item) => item.missionId === level);
        if (identity) entry.versions = [{ identity, source: 'room-credit' }];
        return entry;
      }),
    );
  }

  merge(entries: DeviceCompletion[], finishImport = false) {
    return writeCompletions(this.db, entries, finishImport);
  }

  async count() {
    return (await this.list()).length;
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
          throw Error('Finish the pending progress import before importing another file.');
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
