import { IDBFactory } from 'fake-indexeddb';
import { expect, it } from 'vitest';
import { openLocalDrafts } from './local-draft-storage.ts';
import { newDraft } from './local-draft-record.ts';
import { openDraftDatabase, DRAFT_HISTORY } from './local-draft-database.ts';
import { completed } from './outbox-idb.ts';
import { projectBackup, seedLegacyDrafts, writeRawDraft } from './local-draft-test-fixtures.ts';

it('restores the migration copy when a damaged history row has the same revision', async () => {
  const factory = new IDBFactory();
  const original = newDraft(projectBackup);
  await seedLegacyDrafts(factory, [original]);
  const projects = await openLocalDrafts(factory);
  await projects.rename(original.id, 0, 'New name');
  const db = await openDraftDatabase(factory);
  const tx = db.transaction(DRAFT_HISTORY, 'readwrite');
  const done = completed(tx);
  tx.objectStore(DRAFT_HISTORY).put({ ...original, backup: null });
  await done;
  db.close();
  expect(await projects.history(original.id)).toEqual([original]);
  expect(await projects.restore(original.id, 1, 0)).toMatchObject({
    kind: 'saved',
    draft: { revision: 2, backup: { name: projectBackup.name } },
  });
  await writeRawDraft(factory, { ...original, revision: 2, backup: null });
  expect(await projects.recoverCorrupt(original.id, 0)).toMatchObject({
    kind: 'saved',
    draft: { revision: 3, backup: { name: projectBackup.name } },
  });
  projects.close();
});
