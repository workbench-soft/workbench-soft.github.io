import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { decodeBackup, parseBackup, BACKUP_BYTES, type BlueprintBackup } from '../shared/machine-blueprint-backup.ts';
import { openBackups } from './blueprint-backup-storage.ts';

const backup: BlueprintBackup = {
  schemaVersion: 1,
  catalogVersion: 1,
  name: 'Workshop A',
  savedAt: 100,
  level: -1,
  design: { parts: [{ id: 'ball-a', kind: 'ball', x: 20, y: 50, a: 0 }], links: [] },
};

describe('Kinetic blueprint backups', () => {
  it('round-trips portable designs without copying credentials or victory', () => {
    const input = { ...backup, room: 'secret', token: 'secret', won: true };
    expect(parseBackup(JSON.stringify(input))).toEqual(backup);
    const part = { ...backup.design.parts[0], velocity: 99, secret: 'token' };
    expect(decodeBackup({ ...backup, design: { parts: [part], links: [] } })).toEqual(backup);
  });

  it('rejects malformed blueprints, unsupported versions and oversized files', () => {
    for (const invalid of [
      { schemaVersion: 2 },
      { catalogVersion: 2 },
      { name: '' },
      { level: Number.MIN_SAFE_INTEGER },
      { design: { parts: [], links: [{ id: 'x', from: 'a', to: 'b', length: 1 }] } },
    ]) {
      expect(() => decodeBackup({ ...backup, ...invalid })).toThrow('Invalid blueprint backup');
    }
    expect(() => parseBackup(' '.repeat(BACKUP_BYTES + 1))).toThrow('Blueprint file too large');
  });

  it('preserves named snapshots separately and restores them after database reopen', async () => {
    const factory = new IDBFactory();
    const db = await openBackups(factory);
    const first = await db.add(backup);
    const second = await db.add({ ...backup, name: 'Workshop B', savedAt: 200 });
    db.close();
    const reopened = await openBackups(factory);
    try {
      expect(await reopened.list()).toEqual([second, first]);
      await reopened.remove(second.id);
      expect(await reopened.list()).toEqual([first]);
    } finally {
      reopened.close();
    }
  });

  it('refuses overflow instead of deleting older backups', async () => {
    const db = await openBackups(new IDBFactory());
    try {
      for (let i = 0; i < 64; i++) await db.add({ ...backup, savedAt: i });
      await expect(db.add(backup)).rejects.toThrow('Backup limit reached');
      expect(await db.list()).toHaveLength(64);
    } finally {
      db.close();
    }
  });
});
