import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { currentMissionProgressIdentity } from '../shared/machine-mission-progress.ts';
import { openCampaignNotebook } from './campaign-notebook-storage.ts';
import { openPersonalProgress } from './personal-progress-storage.ts';
import { progressTestLock } from './progress-backup-lock-fixture.ts';
import {
  collectProgressBackup,
  importProgressBackup,
  clearLocalProgress,
  pendingProgressBackup,
} from './progress-backup-storage.ts';

describe('W10 personal progress transfer', () => {
  it('merges versioned best results idempotently and preserves another device history', async () => {
    const from = new IDBFactory();
    const to = new IDBFactory();
    const identity = (await currentMissionProgressIdentity(-2))!;
    const old = { ...identity, missionRevision: 'a'.repeat(64) };
    const a = await openPersonalProgress(from);
    const notes = await openCampaignNotebook(from);
    await a.importCredits({ schemaVersion: 1, catalogVersion: 1, completed: [-2], identities: [identity] });
    await notes.run(identity, 'secret-room', 'run-a', true, 2);
    await notes.run(old, 'secret-room', 'run-a', true, 0);
    await notes.hint(identity, 2);
    a.close();
    notes.close();
    const file = await collectProgressBackup(from);
    expect(JSON.stringify(file)).not.toMatch(/secret-room|run-a|room-credit|participantId/);
    const b = await openPersonalProgress(to);
    const otherNotes = await openCampaignNotebook(to);
    await b.record(3);
    await otherNotes.run(identity, 'another-room', 'another-run', true, 1);
    await importProgressBackup(file, to);
    await importProgressBackup(file, to);
    expect(await pendingProgressBackup(to)).toBeUndefined();
    expect(await b.count()).toBe(2);
    expect((await b.list()).find((entry) => entry.level === -2)).toMatchObject({
      source: 'imported-device',
      versions: [{ identity, source: 'imported-device' }],
    });
    const merged = await otherNotes.list();
    expect(merged).toHaveLength(2);
    expect(merged.find((entry) => entry.identity.missionRevision === identity.missionRevision)).toMatchObject({
      attempts: 1,
      hintsUsed: 2,
      bestParts: 1,
      completed: true,
    });
    expect(merged.find((entry) => entry.identity.missionRevision === old.missionRevision)?.bestParts).toBe(0);
    b.close();
    otherNotes.close();
    const reopened = await collectProgressBackup(to);
    expect(reopened.completed).toHaveLength(2);
    await clearLocalProgress(to, progressTestLock());
    const cleared = await collectProgressBackup(to);
    expect(cleared.completed).toEqual([]);
    expect(cleared.notebook).toEqual([]);
  });

  it('refuses replacing an unfinished import from another tab', async () => {
    const factory = new IDBFactory();
    const first = await collectProgressBackup(factory);
    const second = { ...first, savedAt: first.savedAt + 1 };
    const a = await openPersonalProgress(factory);
    const b = await openPersonalProgress(factory);
    try {
      await a.stageImport(first);
      await expect(b.stageImport(second)).rejects.toThrow('Finish the pending');
      expect(await pendingProgressBackup(factory)).toEqual(first);
      await importProgressBackup(first, factory);
      await b.stageImport(second);
      expect(await pendingProgressBackup(factory)).toEqual(second);
    } finally {
      a.close();
      b.close();
    }
  });
});
