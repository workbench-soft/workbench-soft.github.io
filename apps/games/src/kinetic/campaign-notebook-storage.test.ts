import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { currentMissionProgressIdentity } from '../shared/machine-mission-progress.ts';
import { openCampaignNotebook } from './campaign-notebook-storage.ts';

describe('W05 durable campaign observations', () => {
  it('deduplicates server runs across tabs, reconnects and reloads while retaining the best result', async () => {
    const factory = new IDBFactory();
    const identity = (await currentMissionProgressIdentity(-2))!;
    const a = await openCampaignNotebook(factory);
    const b = await openCampaignNotebook(factory);
    try {
      await Promise.all([
        a.run(identity, 'workshop', 'run-a', false, 3),
        b.run(identity, 'workshop', 'run-a', false, 3),
      ]);
      await Promise.all([a.hint(identity, 2), b.run(identity, 'workshop', 'run-a', true, 3)]);
      await a.run(identity, 'workshop', 'run-b', true, 1);
      await b.run(identity, 'workshop', 'run-a', false, 3);
      expect(await a.list()).toMatchObject([{ level: -2, attempts: 2, hintsUsed: 2, completed: true, bestParts: 1 }]);
    } finally {
      a.close();
      b.close();
    }
    const reopened = await openCampaignNotebook(factory);
    try {
      await reopened.run(identity, 'workshop', 'run-b', true, 1);
      expect((await reopened.list())[0].attempts).toBe(2);
      await reopened.run(identity, 'another-workshop', 'run-b', false, 1);
      expect((await reopened.list())[0].attempts).toBe(3);
    } finally {
      reopened.close();
    }
  });

  it('preserves historical revisions instead of assigning old best results to changed rules', async () => {
    const db = await openCampaignNotebook(new IDBFactory());
    const identity = (await currentMissionProgressIdentity(-2))!;
    try {
      await db.run(identity, 'room', 'run', true, 1);
      const changed = { ...identity, missionRevision: 'a'.repeat(64) };
      await db.run(changed, 'room', 'run', false, 2);
      const records = await db.list();
      expect(records).toHaveLength(2);
      expect(records.find((record) => record.identity.missionRevision === identity.missionRevision)?.completed).toBe(
        true,
      );
      expect(
        records.find((record) => record.identity.missionRevision === changed.missionRevision)?.bestParts,
      ).toBeUndefined();
      await expect(db.hint(identity, 4)).rejects.toThrow('Invalid hint stage');
      expect((await db.list()).every((record) => record.hintsUsed === 0)).toBe(true);
    } finally {
      db.close();
    }
  });
});
