import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { openRunOutbox } from './run-outbox-storage.ts';
import { pendingRun } from './run-outbox-test-support.ts';

describe('Run command storage', () => {
  it('serializes tab writers, preserves the original and settles only its exact identity', async () => {
    const factory = new IDBFactory(),
      a = await openRunOutbox(factory),
      b = await openRunOutbox(factory);
    const first = pendingRun(),
      second = { ...first, command: { ...first.command, commandId: crypto.randomUUID() } };
    expect(await Promise.all([a.stage(first), b.stage(second)])).toEqual([true, false]);
    expect(await b.read(first.room, first.actor)).toEqual(first);
    await b.settle(second);
    expect(await a.read(first.room, first.actor)).toEqual(first);
    await a.settle(first);
    expect(await b.read(first.room, first.actor)).toBeUndefined();
    a.close();
    b.close();
  });
  it('recovers an exact immutable command after the database is reopened', async () => {
    const factory = new IDBFactory(),
      db = await openRunOutbox(factory),
      entry = pendingRun();
    await db.stage(entry);
    db.close();
    const restored = await openRunOutbox(factory);
    expect(await restored.read(entry.room, entry.actor)).toEqual(entry);
    expect(await restored.read(entry.room + '-other', entry.actor)).toBeUndefined();
    restored.close();
  });
});
