import { completed, result } from './outbox-idb.ts';
import { decodeLocalRun, type LocalRunRecord } from './local-run-record.ts';
import { openDraftDatabase, DRAFT_STORE, LOCAL_RUN_STORE } from './local-draft-database.ts';
import { decodeDraft } from './local-draft-record.ts';

export async function openLocalRuns(factory: IDBFactory = indexedDB) {
  return new LocalRunStorage(await openDraftDatabase(factory));
}

export class LocalRunStorage {
  constructor(private readonly db: IDBDatabase) {}

  async read(id: string) {
    const value = await result(this.db.transaction(LOCAL_RUN_STORE).objectStore(LOCAL_RUN_STORE).get(id));
    return value === undefined ? undefined : decodeLocalRun(value);
  }

  async write(value: LocalRunRecord, expected: number | undefined) {
    const next = decodeLocalRun(value);
    const tx = this.db.transaction([LOCAL_RUN_STORE, DRAFT_STORE], 'readwrite');
    const done = completed(tx);
    const store = tx.objectStore(LOCAL_RUN_STORE);
    const project = tx.objectStore(DRAFT_STORE).get(next.id);
    let saved = false;
    project.addEventListener('success', () => {
      if (project.result === undefined) return;
      try {
        if (decodeDraft(project.result).revision !== next.revision) return;
      } catch {
        tx.abort();
        return;
      }
      const request = store.get(next.id);
      request.addEventListener('success', () => {
        try {
          const previous = request.result === undefined ? undefined : decodeLocalRun(request.result);
          if (previous && previous.revision > next.revision) return;
          if (previous?.stamp !== expected) return;
          if (next.stamp !== (expected ?? 0) + 1) return;
          store.put(next);
          saved = true;
        } catch {
          tx.abort();
        }
      });
    });
    await done;
    return saved;
  }

  async remove(id: string, expected: number) {
    const tx = this.db.transaction(LOCAL_RUN_STORE, 'readwrite');
    const done = completed(tx);
    const store = tx.objectStore(LOCAL_RUN_STORE);
    const request = store.get(id);
    request.addEventListener('success', () => {
      if (request.result?.stamp === expected) store.delete(id);
    });
    await done;
  }

  close() {
    this.db.close();
  }
}
