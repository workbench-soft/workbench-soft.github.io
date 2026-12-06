import { completed } from './outbox-idb.ts';
import { decodeDeviceCompletion, mergeDeviceCompletion, type DeviceCompletion } from './personal-progress-record.ts';

export const MISSIONS = 'missions';
export const META = 'metadata';
export const PENDING_PROGRESS = 'pending-progress-import-v1';

export async function writeCompletions(db: IDBDatabase, values: DeviceCompletion[], finishImport = false) {
  const entries = new Map<number, DeviceCompletion>();
  for (const value of values) {
    const entry = decodeDeviceCompletion(value);
    entries.set(entry.level, mergeDeviceCompletion(entries.get(entry.level), entry));
  }
  const tx = db.transaction([MISSIONS, META], 'readwrite');
  const done = completed(tx);
  const store = tx.objectStore(MISSIONS);
  let failure: unknown;
  for (const entry of entries.values()) {
    const request = store.get(entry.level);
    request.addEventListener('success', () => {
      try {
        store.put(mergeDeviceCompletion(request.result, entry));
      } catch (error) {
        failure = error;
        tx.abort();
      }
    });
  }
  if (finishImport) tx.objectStore(META).delete(PENDING_PROGRESS);
  try {
    await done;
  } catch (error) {
    throw failure ?? error;
  }
}
