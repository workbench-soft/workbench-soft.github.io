import { describe, expect, it } from 'vitest';
import { IDBFactory } from 'fake-indexeddb';
import { decodePersonalCredit } from './personal-credit-client.ts';
import { openPersonalProgress } from './personal-progress-storage.ts';

const actor = 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa';
const credits = { schemaVersion: 1, catalogVersion: 1, participantId: actor, completed: [-19, 3] };

describe('Kinetic personal credit import', () => {
  it('rejects another actor, incompatible catalog, invalid mission or duplicate credits', () => {
    expect(decodePersonalCredit(credits, actor)).toEqual({ schemaVersion: 1, catalogVersion: 1, completed: [-19, 3] });
    for (const change of [
      { participantId: 'other' },
      { catalogVersion: 2 },
      { completed: [-1] },
      { completed: [3, 3] },
      { sharedCompleted: [3, 3] },
      { sharedCompleted: [-1] },
    ]) {
      expect(() => decodePersonalCredit({ ...credits, ...change }, actor)).toThrow('Invalid personal credit response');
    }
  });

  it('does not import shared workshop history as personal credit', async () => {
    const db = await openPersonalProgress(new IDBFactory());
    try {
      const decoded = decodePersonalCredit({ ...credits, sharedCompleted: [-19, 3, 4] }, actor);
      expect(decoded.sharedCompleted).toEqual([-19, 3, 4]);
      await db.importCredits(decoded);
      expect((await db.list()).map((entry) => entry.level).toSorted((a, b) => a - b)).toEqual([-19, 3]);
    } finally {
      db.close();
    }
  });

  it('merges verified room credits with local history without double counting after restart', async () => {
    const factory = new IDBFactory();
    const db = await openPersonalProgress(factory);
    await db.migrate('[1,2]');
    await db.importCredits(decodePersonalCredit(credits, actor));
    expect(await db.count()).toBe(3);
    db.close();
    const reopened = await openPersonalProgress(factory);
    try {
      await reopened.importCredits(decodePersonalCredit(credits, actor));
      expect(await reopened.count()).toBe(3);
    } finally {
      reopened.close();
    }
  });
});
