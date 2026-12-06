import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { openLocalDrafts } from './local-draft-storage.ts';
import { projectBackup, writeRawDraft } from './local-draft-test-fixtures.ts';

describe('Kinetic damaged project recovery', () => {
  it('keeps healthy projects visible and recovers a damaged head from committed history', async () => {
    const factory = new IDBFactory();
    const db = await openLocalDrafts(factory);
    try {
      const broken = await db.create(projectBackup);
      const healthy = await db.create({ ...projectBackup, name: 'Healthy project' });
      await db.rename(broken.id, 0, 'Second revision');
      await writeRawDraft(factory, { ...broken, revision: 1, backup: { invalid: true } });
      expect(await db.list()).toEqual([healthy]);
      expect(await db.issues()).toMatchObject([{ id: broken.id }]);
      expect(await db.history(broken.id)).toEqual([broken]);
      expect(await db.recoverCorrupt(broken.id, 0)).toMatchObject({ kind: 'saved', draft: { revision: 2 } });
      expect((await db.read(broken.id))?.backup.design).toEqual(broken.backup.design);
      expect(await db.issues()).toEqual([]);
      expect(await db.recoverCorrupt(broken.id, 0)).toMatchObject({ kind: 'conflict' });
      expect(await db.removeCorrupt(healthy.id)).toBe(false);
    } finally {
      db.close();
    }
  });

  it('removes a damaged project only while it remains damaged and clears its history', async () => {
    const factory = new IDBFactory();
    const db = await openLocalDrafts(factory);
    try {
      const draft = await db.create(projectBackup);
      await db.rename(draft.id, 0, 'New name');
      await writeRawDraft(factory, { ...draft, revision: 1, schemaVersion: 3 });
      expect(await db.remove(draft.id, 1)).toBe(false);
      expect(await db.removeCorrupt(draft.id)).toBe(true);
      expect(await db.history(draft.id)).toEqual([]);
      expect(await db.recoverCorrupt(draft.id, 0)).toEqual({ kind: 'missing' });
      expect(await db.read(draft.id)).toBeUndefined();
    } finally {
      db.close();
    }
  });

  it('does not let simultaneous recovery replace a newly restored project', async () => {
    const factory = new IDBFactory();
    const a = await openLocalDrafts(factory);
    const b = await openLocalDrafts(factory);
    try {
      const draft = await a.create(projectBackup);
      await a.rename(draft.id, 0, 'New name');
      await writeRawDraft(factory, { ...draft, revision: 1, backup: null });
      const results = await Promise.all([a.recoverCorrupt(draft.id, 0), b.recoverCorrupt(draft.id, 0)]);
      expect(results.map(({ kind }) => kind).toSorted()).toEqual(['conflict', 'saved']);
      expect((await a.read(draft.id))?.revision).toBe(2);
    } finally {
      a.close();
      b.close();
    }
  });
});
