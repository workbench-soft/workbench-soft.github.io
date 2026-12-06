import { IDBFactory, IDBObjectStore } from 'fake-indexeddb';
import { describe, expect, it, vi } from 'vitest';
import { openLocalDrafts } from './local-draft-storage.ts';
import { openDraftDatabase, LOCAL_RUN_STORE } from './local-draft-database.ts';
import { projectBackup, writeRawDraft } from './local-draft-test-fixtures.ts';
import { completed, result } from './outbox-idb.ts';

async function storeRun(factory: IDBFactory, id: string) {
  const db = await openDraftDatabase(factory);
  const tx = db.transaction(LOCAL_RUN_STORE, 'readwrite');
  const done = completed(tx);
  tx.objectStore(LOCAL_RUN_STORE).put({ schemaVersion: 1, id, revision: 0, stamp: 1, savedAt: 1, won: false });
  await done;
  return db;
}

describe('project and simulation retention', () => {
  it('deletes a run with its project while retaining other projects and stale delete targets', async () => {
    const factory = new IDBFactory();
    const projects = await openLocalDrafts(factory);
    const draft = await projects.create(projectBackup);
    const other = await projects.create(projectBackup);
    const db = await storeRun(factory, draft.id);
    const second = await storeRun(factory, other.id);
    const read = (id: string) => result(db.transaction(LOCAL_RUN_STORE).objectStore(LOCAL_RUN_STORE).get(id));
    expect(await projects.remove(draft.id, 1)).toBe(false);
    expect(await read(draft.id)).toBeDefined();
    expect(await projects.remove(draft.id, 0)).toBe(true);
    expect(await read(draft.id)).toBeUndefined();
    expect(await read(other.id)).toBeDefined();
    projects.close();
    db.close();
    second.close();
  });

  it('clears the retained run when explicitly removing a damaged project', async () => {
    const factory = new IDBFactory();
    const projects = await openLocalDrafts(factory);
    const draft = await projects.create(projectBackup);
    const db = await storeRun(factory, draft.id);
    await writeRawDraft(factory, { ...draft, schemaVersion: 99 });
    expect(await projects.removeCorrupt(draft.id)).toBe(true);
    expect(await result(db.transaction(LOCAL_RUN_STORE).objectStore(LOCAL_RUN_STORE).get(draft.id))).toBeUndefined();
    projects.close();
    db.close();
  });

  it('rolls back project deletion if deleting its run fails', async () => {
    const factory = new IDBFactory();
    const projects = await openLocalDrafts(factory);
    const draft = await projects.create(projectBackup);
    const db = await storeRun(factory, draft.id);
    const remove = IDBObjectStore.prototype.delete;
    const fault = vi.spyOn(IDBObjectStore.prototype, 'delete').mockImplementation(function (
      this: globalThis.IDBObjectStore,
      key,
    ) {
      if (this.name === LOCAL_RUN_STORE) throw Error('Failed run deletion');
      return remove.call(this, key);
    });
    await expect(projects.remove(draft.id, 0)).rejects.toThrow(/aborted/i);
    fault.mockRestore();
    expect(await projects.read(draft.id)).toEqual(draft);
    expect(await result(db.transaction(LOCAL_RUN_STORE).objectStore(LOCAL_RUN_STORE).get(draft.id))).toBeDefined();
    projects.close();
    db.close();
  });
});
