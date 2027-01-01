import { IDBFactory, IDBObjectStore } from 'fake-indexeddb';
import { expect, it, vi } from 'vitest';
import { REPLAY_ENGINE } from '../shared/machine-checkpoint.ts';
import { changeDraft } from './local-draft-change.ts';
import { DRAFT_STORE, LOCAL_RUN_STORE, openDraftDatabase } from './local-draft-database.ts';
import { newDraft } from './local-draft-record.ts';
import { LocalRunStorage } from './local-run-storage.ts';
import { completed, result } from './outbox-idb.ts';

const draft = newDraft({
  schemaVersion: 1,
  catalogVersion: 1,
  name: 'Original',
  savedAt: 1,
  level: -1,
  design: { parts: [], links: [] },
});
const timing = { speed: 1 as const, elapsedUs: 500000, demandUnits: 120000000 };
const run = {
  schemaVersion: 2 as const,
  id: draft.id,
  savedAt: 2,
  stamp: 1,
  revision: 0,
  won: false,
  controlRev: 2,
  timing,
  checkpoint: {
    schemaVersion: 2 as const,
    engine: REPLAY_ENGINE,
    runId: crypto.randomUUID(),
    revision: 0,
    blueprintHash: 'a'.repeat(64),
    tick: 30,
    elapsedMs: 500,
    phase: 'paused' as const,
    controlRev: 2,
    timing,
  },
} as const;

async function setup(revision = 0) {
  const db = await openDraftDatabase(new IDBFactory());
  const tx = db.transaction([DRAFT_STORE, LOCAL_RUN_STORE], 'readwrite');
  const done = completed(tx);
  tx.objectStore(DRAFT_STORE).put({ ...draft, revision });
  tx.objectStore(LOCAL_RUN_STORE).put(run);
  await done;
  return db;
}

it('keeps the exact paused run across repeated renames and rejects stale writes', async () => {
  const db = await setup();
  const runs = new LocalRunStorage(db);
  await changeDraft(db, draft.id, 0, { name: 'Second' });
  await changeDraft(db, draft.id, 1, { name: 'Third' });
  expect(await runs.read(draft.id)).toEqual({
    ...run,
    revision: 2,
    stamp: 3,
    checkpoint: { ...run.checkpoint, revision: 2 },
  });
  expect(await runs.write({ ...run, stamp: 2 }, 1)).toBe(false);
  runs.close();
});

it('does not revive an attempt from before a design edit', async () => {
  const db = await setup(1);
  await changeDraft(db, draft.id, 1, { name: 'Other design' });
  expect(await new LocalRunStorage(db).read(draft.id)).toEqual(run);
  db.close();
});

it('rolls the name back with the checkpoint if the write fails', async () => {
  const db = await setup();
  const original = IDBObjectStore.prototype.put;
  const put = vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(function (this: IDBObjectStore, value) {
    const request = original.call(this, value);
    if (this.name === LOCAL_RUN_STORE) this.transaction.abort();
    return request;
  });
  try {
    await expect(changeDraft(db, draft.id, 0, { name: 'Lost' })).rejects.toThrow('Outbox write aborted');
    expect(await result(db.transaction(DRAFT_STORE).objectStore(DRAFT_STORE).get(draft.id))).toEqual(draft);
    expect(await new LocalRunStorage(db).read(draft.id)).toEqual(run);
  } finally {
    put.mockRestore();
    db.close();
  }
});
