import { IDBFactory, IDBObjectStore } from 'fake-indexeddb';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { openLocalDrafts } from './local-draft-storage.ts';
import { DRAFT_DATABASE, DRAFT_LEGACY, DRAFT_STORE } from './local-draft-database.ts';
import { projectBackup, seedLegacyDrafts } from './local-draft-test-fixtures.ts';
import { newDraft } from './local-draft-record.ts';
import { result } from './outbox-idb.ts';

afterEach(() => vi.restoreAllMocks());

describe('Kinetic project write failures', () => {
  it.each(['quota', 'crash'])('preserves the committed project and history on %s during save', async (failure) => {
    const factory = new IDBFactory();
    const db = await openLocalDrafts(factory);
    const draft = await db.create(projectBackup);
    const put = IDBObjectStore.prototype.put;
    vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(function (
      this: globalThis.IDBObjectStore,
      value,
      key,
    ) {
      if (this.name !== DRAFT_STORE) return put.call(this, value, key);
      if (failure === 'quota') throw new DOMException('Storage full', 'QuotaExceededError');
      const request = put.call(this, value, key);
      this.transaction.abort();
      return request;
    });
    await expect(db.rename(draft.id, 0, 'Uncommitted name')).rejects.toThrow(/aborted/i);
    vi.restoreAllMocks();
    db.close();
    const reopened = await openLocalDrafts(factory);
    expect(await reopened.read(draft.id)).toEqual(draft);
    expect(await reopened.history(draft.id)).toEqual([]);
    expect(await reopened.rename(draft.id, 0, 'Retried')).toMatchObject({ kind: 'saved' });
    reopened.close();
  });

  it('keeps the previous schema and originals when migration backup runs out of space', async () => {
    const factory = new IDBFactory();
    const draft = newDraft(projectBackup);
    await seedLegacyDrafts(factory, [draft]);
    const add = IDBObjectStore.prototype.add;
    vi.spyOn(IDBObjectStore.prototype, 'add').mockImplementation(function (
      this: globalThis.IDBObjectStore,
      value,
      key,
    ) {
      if (this.name === DRAFT_LEGACY) throw new DOMException('Storage full', 'QuotaExceededError');
      return add.call(this, value, key);
    });
    await expect(openLocalDrafts(factory)).rejects.toThrow(/aborted/i);
    vi.restoreAllMocks();
    const old = await result(factory.open(DRAFT_DATABASE, 1));
    expect(old.version).toBe(1);
    expect(await result(old.transaction(DRAFT_STORE).objectStore(DRAFT_STORE).get(draft.id))).toEqual(draft);
    old.close();
    const retried = await openLocalDrafts(factory);
    expect(await retried.read(draft.id)).toEqual(draft);
    retried.close();
  });

  it('reports a blocked upgrade and permits retry after the old tab closes', async () => {
    const factory = new IDBFactory();
    await seedLegacyDrafts(factory, [newDraft(projectBackup)]);
    const oldTab = await result(factory.open(DRAFT_DATABASE, 1));
    await expect(openLocalDrafts(factory)).rejects.toThrow('Close other Kinetic tabs');
    oldTab.close();
    const retried = await openLocalDrafts(factory);
    expect(await retried.list()).toHaveLength(1);
    retried.close();
  });

  it('finishes an in-flight transaction before closing a tab connection', async () => {
    const factory = new IDBFactory();
    const db = await openLocalDrafts(factory);
    const draft = await db.create(projectBackup);
    const saving = db.rename(draft.id, 0, 'Closed during save');
    db.close();
    expect(await saving).toMatchObject({ kind: 'saved' });
    const reopened = await openLocalDrafts(factory);
    expect(await reopened.read(draft.id)).toMatchObject({ revision: 1, backup: { name: 'Closed during save' } });
    reopened.close();
  });

  it('drains concurrent renames but rejects new writes after close', async () => {
    const factory = new IDBFactory();
    const db = await openLocalDrafts(factory);
    const first = await db.create(projectBackup);
    const second = await db.create(projectBackup);
    const saves = [db.rename(first.id, 0, 'First'), db.rename(second.id, 0, 'Second')];
    db.close();
    await expect(db.rename(first.id, 1, 'Late')).rejects.toMatchObject({ name: 'InvalidStateError' });
    expect(await Promise.all(saves)).toMatchObject([{ kind: 'saved' }, { kind: 'saved' }]);
  });
});
