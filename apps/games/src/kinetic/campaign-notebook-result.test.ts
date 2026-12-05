import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { currentMissionProgressIdentity } from '../shared/machine-mission-progress.ts';
import { openCampaignNotebook } from './campaign-notebook-storage.ts';
import { decodeCampaignResult } from './campaign-notebook-result.ts';
import { collectProgressBackup, importProgressBackup } from './progress-backup-storage.ts';

describe('W10 versioned result metrics', () => {
  it('keeps the inventory and time from the best part count, breaking ties by elapsed time', async () => {
    const factory = new IDBFactory();
    const identity = (await currentMissionProgressIdentity(-2))!;
    const db = await openCampaignNotebook(factory);
    try {
      await db.run(identity, 'room', 'first', true, 2, { elapsedMs: 100, inventory: { ball: 1, beam: 1 } });
      await db.run(identity, 'room', 'less', true, 1, { elapsedMs: 300, inventory: { ball: 1 } });
      await db.run(identity, 'room', 'faster', true, 1, { elapsedMs: 200, inventory: { beam: 1 } });
      await db.run(identity, 'room', 'slower', true, 1, { elapsedMs: 900, inventory: { weight: 1 } });
      await db.run(identity, 'room', 'duplicate', true, 2, { elapsedMs: 10, inventory: { weight: 2 } });
      await db.run(identity, 'room', 'faster', true, 1, { elapsedMs: 200, inventory: { beam: 1 } });
      expect((await db.list())[0]).toMatchObject({
        bestParts: 1,
        attempts: 5,
        bestResult: { parts: 1, elapsedMs: 200, inventory: { beam: 1 } },
      });
      const historical = { ...identity, missionRevision: 'b'.repeat(64) };
      await db.run(historical, 'room', 'different-rules', true, 0, { elapsedMs: 1, inventory: {} });
      const backup = await collectProgressBackup(factory);
      const other = new IDBFactory();
      await importProgressBackup(backup, other);
      await importProgressBackup(backup, other);
      expect((await collectProgressBackup(other)).notebook).toEqual(backup.notebook);
      await db.run(identity, 'room', 'legacy-better', true, 0);
      expect(
        (await db.list()).find((entry) => entry.identity.missionRevision === identity.missionRevision)?.bestResult,
      ).toBeUndefined();
    } finally {
      db.close();
    }
  });

  it('rejects malformed metrics and strips unrelated result fields', () => {
    const value = { parts: 1, elapsedMs: 20.5, inventory: { ball: 1 }, token: 'secret' };
    expect(decodeCampaignResult(value)).toEqual({ parts: 1, elapsedMs: 20.5, inventory: { ball: 1 } });
    for (const patch of [
      { elapsedMs: Infinity },
      { elapsedMs: -1 },
      { elapsedMs: 120001 },
      { parts: 241 },
      { inventory: { ball: 2 } },
      { inventory: { missing: 1 } },
      { inventory: { ball: 1.5 } },
      { inventory: { ball: 0 } },
      { inventory: [] },
    ])
      expect(() => decodeCampaignResult({ ...value, ...patch })).toThrow(/Invalid|does not match/);
  });
});
