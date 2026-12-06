import { describe, expect, it, vi } from 'vitest';
import { IDBFactory, IDBObjectStore } from 'fake-indexeddb';
import { openLocalRuns } from './local-run-storage.ts';
import type { LocalRunRecord } from './local-run-record.ts';
import { openDraftDatabase, DRAFT_STORE } from './local-draft-database.ts';
import { completed } from './outbox-idb.ts';
import { newDraft } from './local-draft-record.ts';

const id = 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa';
const record = (stamp: number, revision = 1): LocalRunRecord => ({
  schemaVersion: 1,
  id,
  revision,
  stamp,
  savedAt: stamp,
  won: false,
});
async function project(factory: IDBFactory, revision = 1) {
  const db = await openDraftDatabase(factory);
  const tx = db.transaction(DRAFT_STORE, 'readwrite');
  const done = completed(tx);
  const draft = newDraft(
    { schemaVersion: 1, catalogVersion: 1, name: 'Project', savedAt: 1, level: -1, design: { parts: [], links: [] } },
    id,
  );
  tx.objectStore(DRAFT_STORE).put({ ...draft, revision });
  await done;
  db.close();
}

describe('durable local simulation recovery', () => {
  it('serializes independent tabs and refuses stale revisions or stamps', async () => {
    const factory = new IDBFactory();
    await project(factory);
    const a = await openLocalRuns(factory);
    const b = await openLocalRuns(factory);
    expect(await a.write(record(1), undefined)).toBe(true);
    const outcomes = await Promise.all([a.write(record(2), 1), b.write(record(2), 1)]);
    expect(outcomes.toSorted()).toEqual([false, true]);
    await project(factory, 2);
    expect(await a.write(record(3, 2), 2)).toBe(true);
    expect(await b.write(record(4, 1), 3)).toBe(false);
    a.close();
    b.close();
    const reopened = await openLocalRuns(factory);
    expect(await reopened.read(id)).toEqual(record(3, 2));
    reopened.close();
  });

  it('keeps the previous committed run when a write aborts', async () => {
    const factory = new IDBFactory();
    await project(factory);
    const db = await openLocalRuns(factory);
    await db.write(record(1), undefined);
    const original = IDBObjectStore.prototype.put;
    const put = vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(function (this: IDBObjectStore, value) {
      const request = original.call(this, value);
      this.transaction.abort();
      return request;
    });
    await expect(db.write(record(2), 1)).rejects.toThrow('Outbox write aborted');
    put.mockRestore();
    expect(await db.read(id)).toEqual(record(1));
    await db.remove(id, 0);
    expect(await db.read(id)).toEqual(record(1));
    await db.remove(id, 1);
    expect(await db.read(id)).toBeUndefined();
    db.close();
  });

  it('refuses checkpoint writes for removed projects or an outdated project revision', async () => {
    const factory = new IDBFactory();
    const db = await openLocalRuns(factory);
    expect(await db.write(record(1), undefined)).toBe(false);
    await project(factory, 2);
    expect(await db.write(record(1), undefined)).toBe(false);
    expect(await db.write(record(1, 2), undefined)).toBe(true);
    db.close();
  });
});
