import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { openLocalDrafts, LOCAL_DRAFT_LIMIT, LOCAL_HISTORY_LIMIT } from './local-draft-storage.ts';
import { projectBackup } from './local-draft-test-fixtures.ts';

describe('Kinetic local project management', () => {
  it('renames and duplicates committed projects without editing their sources', async () => {
    const db = await openLocalDrafts(new IDBFactory());
    try {
      const original = await db.create(projectBackup);
      expect(await db.rename(original.id, 0, '  Ramp study  ')).toMatchObject({
        kind: 'saved',
        draft: { revision: 1 },
      });
      const copy = await db.duplicate(original.id, 1);
      expect(copy.kind).toBe('saved');
      if (copy.kind !== 'saved') throw Error('Copy was not saved');
      expect(copy.draft.id).not.toBe(original.id);
      expect(copy.draft.backup.name).toBe('Ramp study copy');
      expect(copy.draft.revision).toBe(0);
      expect(await db.read(original.id)).toMatchObject({ revision: 1, backup: { name: 'Ramp study' } });
      expect(await db.rename(original.id, 1, ' ')).toMatchObject({ kind: 'invalid' });
      expect(await db.duplicate(original.id, 1, 'x'.repeat(81))).toMatchObject({ kind: 'invalid' });
      expect(await db.remove(original.id, 0)).toBe(false);
      expect(await db.remove(original.id, 1)).toBe(true);
      expect(await db.history(original.id)).toEqual([]);
      expect(await db.list()).toEqual([copy.draft]);
    } finally {
      db.close();
    }
  });

  it('retains bounded history and restores through a new revision', async () => {
    const db = await openLocalDrafts(new IDBFactory());
    try {
      const draft = await db.create(projectBackup);
      for (let i = 0; i < LOCAL_HISTORY_LIMIT + 2; i++) {
        expect(await db.rename(draft.id, i, `Revision ${i + 1}`)).toMatchObject({ kind: 'saved' });
      }
      const history = await db.history(draft.id);
      expect(history).toHaveLength(LOCAL_HISTORY_LIMIT);
      expect(history.map((entry) => entry.revision)).toEqual([11, 10, 9, 8, 7, 6, 5, 4, 3, 2]);
      expect(await db.restore(draft.id, 11, 2)).toMatchObject({ kind: 'conflict' });
      expect(await db.restore(draft.id, 12, 0)).toMatchObject({ kind: 'invalid' });
      expect(await db.restore(draft.id, 12, 2)).toMatchObject({
        kind: 'saved',
        draft: { revision: 13, backup: { name: 'Revision 2' } },
      });
      expect((await db.history(draft.id))[0].backup.name).toBe('Revision 12');
    } finally {
      db.close();
    }
  });

  it('rejects stale cross-tab rename, duplicate, restore and delete operations', async () => {
    const factory = new IDBFactory();
    const a = await openLocalDrafts(factory);
    const b = await openLocalDrafts(factory);
    try {
      const draft = await a.create(projectBackup);
      const results = await Promise.all([a.rename(draft.id, 0, 'First'), b.rename(draft.id, 0, 'Second')]);
      expect(results.map(({ kind }) => kind).toSorted()).toEqual(['conflict', 'saved']);
      expect(await b.duplicate(draft.id, 0)).toMatchObject({ kind: 'conflict' });
      expect(await b.restore(draft.id, 0, 0)).toMatchObject({ kind: 'conflict' });
      expect(await b.remove(draft.id, 0)).toBe(false);
      expect(await a.list()).toHaveLength(1);
    } finally {
      a.close();
      b.close();
    }
  });

  it('preserves stored copies when creation or duplication reaches capacity', async () => {
    const db = await openLocalDrafts(new IDBFactory());
    try {
      const first = await db.create(projectBackup);
      for (let i = 1; i < LOCAL_DRAFT_LIMIT; i++) await db.create(projectBackup);
      await expect(db.create(projectBackup)).rejects.toThrow('Local draft limit reached');
      await expect(db.duplicate(first.id, 0)).rejects.toThrow('Local draft limit reached');
      expect(await db.read(first.id)).toEqual(first);
      expect(await db.list()).toHaveLength(LOCAL_DRAFT_LIMIT);
    } finally {
      db.close();
    }
  });
});
