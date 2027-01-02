import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { decodeRecent, RECENT_LIMIT, type RecentProject } from './recent-project-record.ts';
import { completed, result } from './outbox-idb.ts';
import { openRecentProjects } from './recent-project-storage.ts';

const project = (id: number, rev = 1, lastSeen = id): RecentProject => ({
  schemaVersion: 1,
  room: id.toString(16).padStart(24, '0'),
  level: -19,
  won: false,
  rev,
  lastSeen,
});

describe('Kinetic recent workshops', () => {
  it('retains authoritative metadata across reload and excludes credentials and unknown fields', async () => {
    const factory = new IDBFactory();
    const db = await openRecentProjects(factory);
    const entry = { ...project(1), room: 'p-' + project(1).room };
    const input = { ...entry, invite: 'secret', memberToken: 'secret' };
    await db.remember(input);
    db.close();
    const reopened = await openRecentProjects(factory);
    try {
      expect(await reopened.list()).toEqual([entry]);
      await reopened.forget(entry.room);
      expect(await reopened.list()).toEqual([]);
    } finally {
      reopened.close();
    }
  });

  it('prevents a stale tab from rolling back a newer project revision', async () => {
    const factory = new IDBFactory();
    const a = await openRecentProjects(factory);
    const b = await openRecentProjects(factory);
    try {
      const newer = { ...project(1, 4, 100), level: 3, won: true };
      await a.remember(newer);
      await b.remember(project(1, 3, 200));
      expect(await b.list()).toEqual([newer]);
      await b.remember(project(1, 5, 80));
      expect(await a.list()).toEqual([project(1, 5, 100)]);
    } finally {
      a.close();
      b.close();
    }
  });

  it('bounds recent links without deleting server projects', async () => {
    const db = await openRecentProjects(new IDBFactory());
    try {
      for (let id = 1; id <= RECENT_LIMIT + 2; id++) await db.remember(project(id));
      expect(await db.list()).toHaveLength(RECENT_LIMIT);
      expect((await db.list())[0]).toEqual(project(RECENT_LIMIT + 2));
      expect((await db.list()).at(-1)).toEqual(project(3));
    } finally {
      db.close();
    }
  });

  it('rejects malformed room IDs, level IDs, revisions and schema versions', () => {
    for (const invalid of [{ room: 'secret' }, { level: Number.MIN_SAFE_INTEGER }, { rev: -1 }, { schemaVersion: 2 }]) {
      expect(() => decodeRecent({ ...project(1), ...invalid })).toThrow('Invalid recent project');
    }
  });
});

it('isolates an unreadable room without losing valid links or blocking new saves', async () => {
  const factory = new IDBFactory();
  const db = await openRecentProjects(factory);
  const raw = await result(factory.open('kinetic-recent-projects-v1'));
  try {
    await db.remember(project(1));
    const unknown = { ...project(2), schemaVersion: 99 };
    const tx = raw.transaction('rooms', 'readwrite');
    const done = completed(tx);
    tx.objectStore('rooms').put(unknown);
    await done;
    expect(await db.list()).toEqual([project(1)]);
    await db.remember(project(3));
    await db.remember(project(2));
    expect(await db.list()).toEqual([project(3), project(1)]);
    expect(await result(raw.transaction('rooms').objectStore('rooms').get(unknown.room))).toEqual(unknown);
    await expect(db.remember({ ...project(4), rev: -1 })).rejects.toThrow('Invalid recent project');
  } finally {
    db.close();
    raw.close();
  }
});
