import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { openLocalDrafts } from './local-draft-storage.ts';
import { DRAFT_DATABASE, DRAFT_LEGACY } from './local-draft-database.ts';
import { result } from './outbox-idb.ts';
import { recoveryFixtures, seedLegacyDrafts } from './local-draft-test-fixtures.ts';
import { parseBackup } from '../shared/machine-blueprint-backup.ts';

describe('Kinetic project migration', () => {
  it('preserves twenty authored circuit and mechanical projects across upgrade and reopen', async () => {
    const fixtures = recoveryFixtures();
    expect(fixtures).toHaveLength(20);
    const factory = new IDBFactory();
    await seedLegacyDrafts(factory, fixtures);
    const db = await openLocalDrafts(factory);
    for (const original of fixtures) {
      expect(await db.read(original.id)).toEqual(original);
      expect(parseBackup(JSON.stringify(original.backup))).toEqual(original.backup);
      expect(await db.rename(original.id, original.revision, original.backup.name + ' edited')).toMatchObject({
        kind: 'saved',
      });
    }
    db.close();
    const reopened = await openLocalDrafts(factory);
    try {
      for (const original of fixtures) {
        expect(await reopened.restore(original.id, original.revision + 1, original.revision)).toMatchObject({
          kind: 'saved',
          draft: {
            id: original.id,
            revision: original.revision + 2,
            backup: { ...original.backup, savedAt: expect.any(Number) },
          },
        });
        expect((await reopened.read(original.id))?.backup.design).toEqual(original.backup.design);
      }
    } finally {
      reopened.close();
    }
  });

  it('backs up exact legacy rows before upgrade without exporting unknown metadata', async () => {
    const original = recoveryFixtures()[0];
    const raw = { ...original, token: 'private credential', obsolete: { data: 'preserved locally' } };
    const factory = new IDBFactory();
    await seedLegacyDrafts(factory, [raw]);
    const projects = await openLocalDrafts(factory);
    expect(await projects.read(original.id)).toEqual(original);
    projects.close();
    const db = await result(factory.open(DRAFT_DATABASE));
    expect(db.version).toBe(3);
    expect(await result(db.transaction(DRAFT_LEGACY).objectStore(DRAFT_LEGACY).get(original.id))).toEqual(raw);
    db.close();
  });

  it('isolates invalid legacy records while retaining their original recovery copies', async () => {
    const original = recoveryFixtures()[0];
    const broken = { ...original, id: 'broken', schemaVersion: 99 };
    const factory = new IDBFactory();
    await seedLegacyDrafts(factory, [original, broken]);
    const projects = await openLocalDrafts(factory);
    expect(await projects.list()).toEqual([original]);
    expect(await projects.issues()).toMatchObject([{ id: 'broken' }]);
    await expect(projects.read('broken')).rejects.toThrow('Invalid local draft');
    projects.close();
    const db = await result(factory.open(DRAFT_DATABASE));
    expect(await result(db.transaction(DRAFT_LEGACY).objectStore(DRAFT_LEGACY).get('broken'))).toEqual(broken);
    db.close();
  });
});
