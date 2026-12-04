import { IDBFactory } from 'fake-indexeddb';
import { vi } from 'vitest';
import { openDraftDatabase, DRAFT_STORE } from './local-draft-database.ts';
import { completed } from './outbox-idb.ts';
import { localRunProject } from './local-run-test-fixture.ts';

export async function persistedRunProject() {
  const factory = new IDBFactory();
  vi.stubGlobal('indexedDB', factory);
  const draft = localRunProject(),
    db = await openDraftDatabase(factory);
  const tx = db.transaction(DRAFT_STORE, 'readwrite'),
    done = completed(tx);
  tx.objectStore(DRAFT_STORE).put(draft);
  await done;
  db.close();
  return { draft, factory };
}
