import type { MissionProgressIdentity } from '../shared/machine-mission-progress.ts';
import { completed } from './outbox-idb.ts';
import { decodeCampaignRecord, newCampaignRecord, notebookKey } from './campaign-notebook-record.ts';
import { betterCampaignScore, decodeCampaignResult, type CampaignRunMetrics } from './campaign-notebook-result.ts';
import { campaignNotebookCopy } from './campaign-notebook-copy.ts';

export async function recordNotebookRun(
  db: IDBDatabase,
  identity: MissionProgressIdentity,
  room: string,
  runId: string,
  won: boolean,
  parts: number,
  metrics?: CampaignRunMetrics,
) {
  if (!room || !runId || !Number.isSafeInteger(parts) || parts < 0 || parts > 240)
    throw Error(campaignNotebookCopy().invalidRun);
  const bestResult = metrics === undefined ? undefined : decodeCampaignResult({ parts, ...metrics });
  const key = notebookKey(identity);
  const receipt = JSON.stringify([key, room, runId]);
  const tx = db.transaction(['missions', 'runs'], 'readwrite');
  const done = completed(tx);
  const store = tx.objectStore('missions');
  const runs = tx.objectStore('runs');
  let failure: unknown;
  const existing = runs.get(receipt);
  existing.addEventListener('success', () => {
    const request = store.get(key);
    request.addEventListener('success', () => {
      try {
        const entry = request.result ? decodeCampaignRecord(request.result) : newCampaignRecord(identity);
        const score = won ? betterCampaignScore(entry, { bestParts: parts, bestResult }) : entry;
        store.put(
          decodeCampaignRecord({
            ...entry,
            attempts: Math.min(Number.MAX_SAFE_INTEGER, entry.attempts + (existing.result === undefined ? 1 : 0)),
            completed: entry.completed || won,
            bestParts: score.bestParts,
            bestResult: score.bestResult,
          }),
        );
        runs.put(true, receipt);
      } catch (error) {
        failure = error;
        tx.abort();
      }
    });
  });
  try {
    await done;
  } catch (error) {
    throw failure ?? error;
  }
}
