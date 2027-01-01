import { LOCAL_RUN_STORE } from './local-draft-database.ts';
import { decodeLocalRun, type LocalRunRecord } from './local-run-record.ts';

/** Only a rename leaves the physics inputs unchanged. Keep the original blueprint hash for replay validation. */
export function carryRenamedRun(tx: IDBTransaction, id: string, revision: number) {
  const store = tx.objectStore(LOCAL_RUN_STORE);
  const request = store.get(id);
  request.addEventListener('success', () => {
    if (request.result === undefined) return;
    let run: LocalRunRecord;
    try {
      run = decodeLocalRun(request.result);
    } catch {
      // Leave unreadable records intact for recovery.
      return;
    }
    if (run.id !== id || run.revision !== revision || run.stamp >= Number.MAX_SAFE_INTEGER) return;
    try {
      run.revision++;
      run.stamp++;
      if (run.checkpoint) run.checkpoint.revision = run.revision;
      store.put(run);
    } catch {
      tx.abort();
    }
  });
}
