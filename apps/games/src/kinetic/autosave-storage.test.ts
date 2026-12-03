import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { AUTOSAVE_LIMIT, decodeAutosave, type Autosave } from './autosave-record.ts';
import { openAutosaves } from './autosave-storage.ts';

const entry = (id = 1, rev = 1): Autosave => ({
  schemaVersion: 1,
  room: id.toString(16).padStart(24, '0'),
  rev,
  backup: {
    schemaVersion: 1,
    catalogVersion: 1,
    name: 'Test workshop',
    savedAt: id * 100 + rev,
    level: -1,
    design: { parts: [{ id: 'ball-a', kind: 'ball', x: rev, y: 100, a: 0 }], links: [] },
  },
});

describe('Kinetic autosave storage', () => {
  it('preserves the newest committed revision across tabs and reloads', async () => {
    const factory = new IDBFactory();
    const first = await openAutosaves(factory);
    const second = await openAutosaves(factory);
    try {
      await first.write(entry(1, 5));
      await second.write(entry(1, 4));
      expect(await second.read(entry().room)).toEqual(entry(1, 5));
    } finally {
      first.close();
      second.close();
    }
    const restored = await openAutosaves(factory);
    try {
      expect(await restored.read(entry().room)).toEqual(entry(1, 5));
      await restored.remove(entry().room);
      expect(await restored.read(entry().room)).toBeUndefined();
    } finally {
      restored.close();
    }
  });

  it('bounds automatic copies and leaves named backups in their independent database', async () => {
    const db = await openAutosaves(new IDBFactory());
    try {
      for (let i = 1; i <= AUTOSAVE_LIMIT + 1; i++) await db.write(entry(i));
      expect(await db.read(entry(1).room)).toBeUndefined();
      expect(await db.read(entry(2).room)).toEqual(entry(2));
    } finally {
      db.close();
    }
  });

  it('never automatically stores private designs or credential fields', () => {
    expect(() => decodeAutosave({ ...entry(), room: 'p-' + entry().room })).toThrow('Invalid autosave');
    const extra = { ...entry(), token: 'secret', backup: { ...entry().backup, won: true } };
    expect(decodeAutosave(extra)).toEqual(entry());
    expect(() => decodeAutosave({ ...entry(), rev: -1 })).toThrow('Invalid autosave');
  });
});
