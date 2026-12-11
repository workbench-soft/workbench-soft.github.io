import type { MissionProgressIdentity } from '../shared/machine-mission-progress.ts';
import { completed, result } from './outbox-idb.ts';
import { clearNotebook, mergeNotebook } from './campaign-notebook-transfer.ts';
import { recordNotebookRun } from './campaign-notebook-run.ts';
import type { CampaignRunMetrics } from './campaign-notebook-result.ts';
import {
  decodeCampaignRecord,
  newCampaignRecord,
  notebookKey,
  type CampaignRecord,
} from './campaign-notebook-record.ts';
import { campaignNotebookCopy } from './campaign-notebook-copy.ts';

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

  merge(entries: CampaignRecord[]) {
    return mergeNotebook(this.db, entries);
  }

  clear() {
    return clearNotebook(this.db);
  }

  async hint(identity: MissionProgressIdentity, stage: number) {
    if (!Number.isInteger(stage) || stage < 1 || stage > 3) throw Error(campaignNotebookCopy().invalidHintStage);
    const tx = this.db.transaction(RECORDS, 'readwrite');
    const done = completed(tx);
    const store = tx.objectStore(RECORDS);
    const request = store.get(notebookKey(identity));
    let failure: unknown;
    request.addEventListener('success', () => {
      try {
        const entry = request.result ? decodeCampaignRecord(request.result) : newCampaignRecord(identity);
        store.put({ ...entry, hintsUsed: Math.max(entry.hintsUsed, stage) });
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

  run(
    identity: MissionProgressIdentity,
    room: string,
    runId: string,
    won: boolean,
    parts: number,
    metrics?: CampaignRunMetrics,
  ) {
    return recordNotebookRun(this.db, identity, room, runId, won, parts, metrics);
  }

  close() {
    this.db.close();
  }
}
