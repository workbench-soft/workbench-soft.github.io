import { completed } from './outbox-idb.ts';
import { decodeCampaignRecord, mergeCampaignRecord, type CampaignRecord } from './campaign-notebook-record.ts';

export async function mergeNotebook(db: IDBDatabase, values: CampaignRecord[]) {
  const entries = values.map(decodeCampaignRecord);
  const tx = db.transaction('missions', 'readwrite');
  const done = completed(tx);
  const store = tx.objectStore('missions');
  let failure: unknown;
  for (const entry of entries) {
    const request = store.get(entry.key);
    request.addEventListener('success', () => {
      try {
        store.put(mergeCampaignRecord(request.result, entry));
      } catch (error) {
        failure = error;
        tx.abort();
      }
    });
  }
  try {
    await done;
  } catch (error) {
    throw failure ?? error;
  }
}

export async function clearNotebook(db: IDBDatabase) {
  const tx = db.transaction(['missions', 'runs'], 'readwrite');
  const done = completed(tx);
  tx.objectStore('missions').clear();
  tx.objectStore('runs').clear();
  await done;
}
