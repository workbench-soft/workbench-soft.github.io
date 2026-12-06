import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { currentMissionProgressIdentity } from '../shared/machine-mission-progress.ts';
import { decodePersonalCredit } from './personal-credit-client.ts';
import { openPersonalProgress } from './personal-progress-storage.ts';
import { deviceCompletion } from './personal-progress-record.ts';

const actor = 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa';
describe('W10 versioned personal history', () => {
  it('preserves authenticated mission identities and imported history without changing its proof', async () => {
    const db = await openPersonalProgress(new IDBFactory());
    const identity = (await currentMissionProgressIdentity(-2))!;
    const historical = { ...identity, missionRevision: 'a'.repeat(64) };
    const ledger = { schemaVersion: 1, catalogVersion: 1, completed: [-2], identities: [identity] };
    try {
      await db.migrate(null);
      await db.importCredits(decodePersonalCredit({ ...ledger, participantId: actor }, actor));
      await db.merge([
        {
          ...deviceCompletion(-2, 'imported-device'),
          versions: [
            { identity, source: 'imported-device' },
            { identity: historical, source: 'imported-device' },
          ],
        },
      ]);
      await db.record(-2);
      expect(await db.list()).toEqual([
        {
          ...deviceCompletion(-2, 'room-credit'),
          versions: [
            { identity, source: 'room-credit' },
            { identity: historical, source: 'imported-device' },
          ],
        },
      ]);
      expect(() =>
        decodePersonalCredit({ ...ledger, participantId: actor, identities: [historical, identity] }, actor),
      ).toThrow('Invalid personal credit response');
      expect(() => decodePersonalCredit({ ...ledger, participantId: actor, completed: [3] }, actor)).toThrow(
        'Invalid personal credit response',
      );
    } finally {
      db.close();
    }
  });

  it('retains legacy provenance without inventing a mission version during migration', async () => {
    const db = await openPersonalProgress(new IDBFactory());
    try {
      await db.importCredits({ schemaVersion: 1, catalogVersion: 1, completed: [3] });
      await db.migrate('[1,2]');
      expect(await db.list()).toEqual([deviceCompletion(3, 'room-credit'), deviceCompletion(4, 'legacy-device')]);
      await db.clear();
      await db.migrate('[1,2]');
      expect(await db.list()).toEqual([]);
    } finally {
      db.close();
    }
  });
});
