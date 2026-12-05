import { IDBFactory, IDBObjectStore } from 'fake-indexeddb';
import { describe, expect, it, vi } from 'vitest';
import { currentMissionProgressIdentity } from '../shared/machine-mission-progress.ts';
import { newCampaignRecord } from './campaign-notebook-record.ts';
import { openPersonalProgress, PROGRESS_DB } from './personal-progress-storage.ts';
import { collectProgressBackup, importProgressBackup, pendingProgressBackup } from './progress-backup-storage.ts';
import { decodeProgressBackup } from './progress-backup-record.ts';
import { completed, result } from './outbox-idb.ts';

async function fixture() {
  const identity = (await currentMissionProgressIdentity(-2))!;
  return decodeProgressBackup({
    kind: 'kinetic-personal-progress',
    schemaVersion: 1,
    catalogVersion: 1,
    savedAt: 1,
    completed: [{ level: -2, identities: [identity] }],
    notebook: [{ ...newCampaignRecord(identity), attempts: 2, completed: true, bestParts: 2 }],
  });
}

describe('W10 interrupted progress imports', () => {
  it('keeps the import journal after a quota abort and retries without double counting', async () => {
    const factory = new IDBFactory();
    const backup = await fixture();
    const db = await openPersonalProgress(factory);
    await db.record(3);
    const original = IDBObjectStore.prototype.put;
    const write = vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(function (
      this: IDBObjectStore,
      value,
      key,
    ) {
      if (this.transaction.db.name === PROGRESS_DB && this.name === 'missions')
        throw new DOMException('Storage full', 'QuotaExceededError');
      return key === undefined ? original.call(this, value) : original.call(this, value, key);
    });
    try {
      await expect(importProgressBackup(backup, factory)).rejects.toThrow('Storage full');
    } finally {
      write.mockRestore();
    }
    expect(await db.count()).toBe(1);
    expect(await pendingProgressBackup(factory)).toEqual(backup);
    db.close();
    await importProgressBackup(backup, factory);
    expect(await pendingProgressBackup(factory)).toBeUndefined();
    const recovered = await collectProgressBackup(factory);
    expect(recovered.completed).toHaveLength(2);
    expect(recovered.notebook[0]).toMatchObject({ attempts: 2, completed: true, bestParts: 2 });
  });

  it('retains corrupt records for recovery and rejects the whole completion transaction', async () => {
    const factory = new IDBFactory();
    const db = await openPersonalProgress(factory);
    const raw = await result(factory.open(PROGRESS_DB, 1));
    const tx = raw.transaction('missions', 'readwrite');
    const done = completed(tx);
    tx.objectStore('missions').put({ schemaVersion: 9, level: -2, source: 'room-credit' });
    await done;
    await expect(importProgressBackup(await fixture(), factory)).rejects.toThrow('Invalid completed mission');
    await expect(db.count()).rejects.toThrow('Invalid completed mission');
    await expect(db.list()).rejects.toThrow('Invalid completed mission');
    expect(await result(raw.transaction('missions').objectStore('missions').get(-2))).toMatchObject({
      schemaVersion: 9,
    });
    expect(await pendingProgressBackup(factory)).toBeDefined();
    raw.close();
    db.close();
  });
});
