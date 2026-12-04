import { completed } from './outbox-idb.ts';
import { migrateDeviceHistory, mergeDeviceCompletion } from './personal-progress-record.ts';
import { MISSIONS, META } from './personal-progress-write.ts';

export const MIGRATED = 'legacy-import-v1';

export async function migratePersonalProgress(db: IDBDatabase, raw: string | null) {
  const tx = db.transaction([MISSIONS, META], 'readwrite');
  const done = completed(tx);
  const meta = tx.objectStore(META);
  const missions = tx.objectStore(MISSIONS);
  let failure: unknown;
  const marker = meta.get(MIGRATED);
  const fail = (error: unknown) => {
    failure = error;
    tx.abort();
  };
  marker.addEventListener('success', () => {
    if (marker.result === true) return;
    try {
      for (const entry of migrateDeviceHistory(raw)) {
        const current = missions.get(entry.level);
        current.addEventListener('success', () => {
          try {
            missions.put(mergeDeviceCompletion(current.result, entry));
          } catch (error) {
            fail(error);
          }
        });
      }
      meta.put(raw, 'legacy-backup-v1');
      meta.put(true, MIGRATED);
    } catch (error) {
      fail(error);
    }
  });
  try {
    await done;
  } catch (error) {
    throw failure ?? error;
  }
}
