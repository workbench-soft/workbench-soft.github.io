import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { migrateDeviceHistory } from './personal-progress-record.ts';
import { completed, result } from './outbox-idb.ts';
import { MISSIONS } from './personal-progress-write.ts';
import { PROGRESS_DB, openPersonalProgress } from './personal-progress-storage.ts';
import { REMIX_START } from '../shared/machine-remix.ts';

describe('Kinetic personal device progress', () => {
  it('maps legacy training numbers to canonical mission IDs and preserves distinct ranges', () => {
    const raw = JSON.stringify([1, 1, 2, -19, REMIX_START, -REMIX_START, null, 0, -1]);
    expect(migrateDeviceHistory(raw).map((entry) => entry.level)).toEqual([3, 4, -19, REMIX_START, -REMIX_START]);
    expect(migrateDeviceHistory('[1]')[0].source).toBe('legacy-device');
  });

  it('imports only once and persists distinct completions across reloads', async () => {
    const factory = new IDBFactory();
    const first = await openPersonalProgress(factory);
    await first.migrate('[1,-19]');
    await first.record(3);
    await first.record(4);
    expect(await first.count()).toBe(3);
    first.close();
    const second = await openPersonalProgress(factory);
    try {
      await second.migrate('[1,2,5]');
      expect(await second.count()).toBe(3);
      await second.record(5);
      expect(await second.count()).toBe(4);
    } finally {
      second.close();
    }
  });

  it('serializes concurrent writes from two tabs without evicting old progress', async () => {
    const factory = new IDBFactory();
    const a = await openPersonalProgress(factory);
    const b = await openPersonalProgress(factory);
    try {
      const history = JSON.stringify(Array.from({ length: 2000 }, (_, i) => i + 1));
      await Promise.all([a.migrate(history), b.migrate(history)]);
      await Promise.all([a.record(2003), b.record(2003), b.record(2004)]);
      expect(await a.count()).toBe(2002);
      expect(await b.count()).toBe(2002);
    } finally {
      a.close();
      b.close();
    }
  });

  it('does not mark a failed migration complete or count sandbox missions', async () => {
    const db = await openPersonalProgress(new IDBFactory());
    try {
      await expect(db.migrate('invalid')).rejects.toThrow(SyntaxError);
      expect(await db.count()).toBe(0);
      await db.migrate('[1]');
      expect(await db.count()).toBe(1);
      await expect(db.record(-1)).rejects.toThrow('Invalid completed mission');
      expect(await db.count()).toBe(1);
    } finally {
      db.close();
    }
  });
});

it('keeps valid campaign victories visible without exporting or overwriting damaged rows', async () => {
  const factory = new IDBFactory();
  const db = await openPersonalProgress(factory);
  const raw = await result(factory.open(PROGRESS_DB));
  try {
    await db.record(3);
    const tx = raw.transaction(MISSIONS, 'readwrite');
    const done = completed(tx);
    const damaged = { level: 4, schemaVersion: 99 };
    tx.objectStore(MISSIONS).put(damaged);
    await done;
    expect(await db.campaignLevels()).toEqual(new Set([3]));
    await expect(db.list()).rejects.toThrow('Invalid completed mission');
    await db.record(5);
    expect(await db.campaignLevels()).toEqual(new Set([3, 5]));
    expect(await result(raw.transaction(MISSIONS).objectStore(MISSIONS).get(4))).toEqual(damaged);
  } finally {
    db.close();
    raw.close();
  }
});
