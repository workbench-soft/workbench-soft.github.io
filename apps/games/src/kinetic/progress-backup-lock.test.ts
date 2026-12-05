import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it, vi } from 'vitest';
import { currentMissionProgressIdentity } from '../shared/machine-mission-progress.ts';
import { newCampaignRecord } from './campaign-notebook-record.ts';
import { decodeProgressBackup } from './progress-backup-record.ts';
import { importProgressBackup, clearLocalProgress, collectProgressBackup } from './progress-backup-storage.ts';
import { PROGRESS_LOCK } from './progress-backup-lock.ts';
import { progressTestLock } from './progress-backup-lock-fixture.ts';

async function fixture() {
  const identity = (await currentMissionProgressIdentity(-2))!;
  return decodeProgressBackup({
    kind: 'kinetic-personal-progress',
    schemaVersion: 1,
    catalogVersion: 1,
    savedAt: 1,
    completed: [{ level: -2, identities: [identity] }],
    notebook: [{ ...newCampaignRecord(identity), completed: true, attempts: 1, bestParts: 1 }],
  });
}

describe('W10 progress transfer coordination', () => {
  it('keeps a clear in another tab behind an import across both progress databases', async () => {
    const factory = new IDBFactory();
    const backup = await fixture();
    const held = Promise.withResolvers<void>();
    const release = Promise.withResolvers<void>();
    const locks = progressTestLock(async () => {
      held.resolve();
      await release.promise;
    });
    const requests = vi.spyOn(locks, 'request');
    const importing = importProgressBackup(backup, factory, locks);
    await held.promise;
    let cleared = false;
    const clearing = clearLocalProgress(factory, locks).then(() => {
      cleared = true;
    });
    const during = await collectProgressBackup(factory);
    expect(during.completed).toHaveLength(1);
    expect(during.notebook).toHaveLength(1);
    expect(cleared).toBe(false);
    expect(requests.mock.calls.map(([name]) => name)).toEqual([PROGRESS_LOCK, PROGRESS_LOCK]);
    release.resolve();
    await Promise.all([importing, clearing]);
    const after = await collectProgressBackup(factory);
    expect(after.completed).toEqual([]);
    expect(after.notebook).toEqual([]);
  });

  it('refuses unsupported destructive clearing before either database changes', async () => {
    const factory = new IDBFactory();
    const backup = await fixture();
    await importProgressBackup(backup, factory, null);
    await expect(clearLocalProgress(factory, null)).rejects.toThrow('Update the browser and retry');
    const stored = await collectProgressBackup(factory);
    expect(stored.completed).toEqual(backup.completed);
    expect(stored.notebook).toEqual(backup.notebook);
  });
});
