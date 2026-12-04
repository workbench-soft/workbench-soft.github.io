import type { MissionProgressIdentity } from '../shared/machine-mission-progress.ts';
import { completed, result } from './outbox-idb.ts';
import {
  decodeCampaignRecord,
  newCampaignRecord,
  notebookKey,
  type CampaignRecord,
} from './campaign-notebook-record.ts';

const DATABASE = 'kinetic-campaign-notebook-v1';
const RECORDS = 'missions';
const RECEIPTS = 'runs';

export async function openCampaignNotebook(factory: IDBFactory = indexedDB) {
  const request = factory.open(DATABASE, 1);
  request.addEventListener('upgradeneeded', () => {
    request.result.createObjectStore(RECORDS, { keyPath: 'key' });
    request.result.createObjectStore(RECEIPTS);
  });
  const db = await result(request);
  db.addEventListener('versionchange', () => db.close());
  return new CampaignNotebook(db);
}

export class CampaignNotebook {
  constructor(private readonly db: IDBDatabase) {}

  async list(): Promise<CampaignRecord[]> {
    return (await result(this.db.transaction(RECORDS).objectStore(RECORDS).getAll())).map(decodeCampaignRecord);
  }

  async hint(identity: MissionProgressIdentity, stage: number) {
    if (!Number.isInteger(stage) || stage < 1 || stage > 3) throw Error('Invalid hint stage');
    const tx = this.db.transaction(RECORDS, 'readwrite');
    const done = completed(tx);
    const store = tx.objectStore(RECORDS);
    const request = store.get(notebookKey(identity));
    request.addEventListener('success', () => {
      const entry = request.result ? decodeCampaignRecord(request.result) : newCampaignRecord(identity);
      store.put({ ...entry, hintsUsed: Math.max(entry.hintsUsed, stage) });
    });
    await done;
  }

  async run(identity: MissionProgressIdentity, room: string, runId: string, won: boolean, parts: number) {
    if (!room || !runId || !Number.isSafeInteger(parts) || parts < 0) throw Error('Invalid observed run');
    const key = notebookKey(identity);
    const receipt = JSON.stringify([key, room, runId]);
    const tx = this.db.transaction([RECORDS, RECEIPTS], 'readwrite');
    const done = completed(tx);
    const store = tx.objectStore(RECORDS);
    const runs = tx.objectStore(RECEIPTS);
    const existing = runs.get(receipt);
    existing.addEventListener('success', () => {
      const request = store.get(key);
      request.addEventListener('success', () => {
        const entry = request.result ? decodeCampaignRecord(request.result) : newCampaignRecord(identity);
        store.put({
          ...entry,
          attempts: entry.attempts + (existing.result === undefined ? 1 : 0),
          completed: entry.completed || won,
          ...(won ? { bestParts: Math.min(entry.bestParts ?? Infinity, parts) } : {}),
        });
        runs.put(true, receipt);
      });
    });
    await done;
  }

  close() {
    this.db.close();
  }
}
