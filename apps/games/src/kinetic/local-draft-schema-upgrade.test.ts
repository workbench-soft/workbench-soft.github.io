import { IDBFactory } from 'fake-indexeddb';
import { expect, it } from 'vitest';
import {
  DRAFT_DATABASE,
  DRAFT_STORE,
  DRAFT_HISTORY,
  DRAFT_LEGACY,
  LOCAL_RUN_STORE,
  openDraftDatabase,
} from './local-draft-database.ts';
import { newDraft } from './local-draft-record.ts';
import { projectBackup } from './local-draft-test-fixtures.ts';
import { result, completed } from './outbox-idb.ts';

it('adds the shared run store to schema v2 without replacing its projects or recovery stores', async () => {
  const factory = new IDBFactory();
  const request = factory.open(DRAFT_DATABASE, 2);
  request.addEventListener('upgradeneeded', () => {
    const db = request.result;
    db.createObjectStore(DRAFT_STORE, { keyPath: 'id' });
    db.createObjectStore(DRAFT_HISTORY, { keyPath: ['id', 'revision'] }).createIndex('project', 'id');
    db.createObjectStore(DRAFT_LEGACY);
  });
  const old = await result(request);
  const draft = newDraft(projectBackup);
  const tx = old.transaction([DRAFT_STORE, DRAFT_HISTORY, DRAFT_LEGACY], 'readwrite');
  const done = completed(tx);
  tx.objectStore(DRAFT_STORE).put(draft);
  tx.objectStore(DRAFT_HISTORY).put(draft);
  tx.objectStore(DRAFT_LEGACY).put(draft, draft.id);
  await done;
  old.close();
  const upgraded = await openDraftDatabase(factory);
  expect(upgraded.version).toBe(3);
  expect(upgraded.objectStoreNames.contains(LOCAL_RUN_STORE)).toBe(true);
  for (const store of [DRAFT_STORE, DRAFT_HISTORY, DRAFT_LEGACY]) {
    expect(await result(upgraded.transaction(store).objectStore(store).getAll())).toEqual([draft]);
  }
  upgraded.close();
});
