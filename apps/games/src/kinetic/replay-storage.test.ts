import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { openReplays, REPLAY_STORE_BYTES } from './replay-storage.ts';
import { replayFixture } from './replay-test-fixture.ts';
import { completed, result } from './outbox-idb.ts';
import { REPLAY_DOCUMENT_BYTES } from '../shared/machine-replay-document.ts';

describe('Bounded replay library storage', () => {
  it('serializes simultaneous tab saves at the five-record cap and preserves exact recipes after reopen', async () => {
    const factory = new IDBFactory(),
      a = await openReplays(factory),
      b = await openReplays(factory);
    const replay = await replayFixture(),
      saved = [];
    for (let i = 0; i < 4; i++) saved.push(await a.add(replay));
    const writes = await Promise.allSettled([a.add(replay), b.add(replay)]);
    expect(writes.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    expect(writes.find((r) => r.status === 'rejected')).toMatchObject({
      reason: { message: expect.stringContaining('full') },
    });
    a.close();
    b.close();
    const restored = await openReplays(factory),
      entries = await restored.list();
    expect(entries).toHaveLength(5);
    for (const entry of entries) expect(JSON.parse(entry.raw)).toEqual(replay);
    await restored.remove(saved[0].id);
    expect(await restored.list()).toHaveLength(4);
    await restored.add(replay);
    expect(await restored.list()).toHaveLength(5);
    restored.close();
  });
  it('enforces the UTF-8 byte budget atomically without discarding older saved files', async () => {
    const factory = new IDBFactory(),
      store = await openReplays(factory),
      replay = await replayFixture();
    const db = await result(factory.open('kinetic-replays-v1', 1));
    const tx = db.transaction('replays', 'readwrite'),
      done = completed(tx);
    const raw = JSON.stringify(replay).padEnd(REPLAY_DOCUMENT_BYTES, ' ');
    for (let i = 0; i < 4; i++)
      tx.objectStore('replays').add({ id: crypto.randomUUID(), name: 'Archive ' + i, savedAt: i, raw });
    await done;
    db.close();
    const before = await store.list();
    expect(before.reduce((sum, r) => sum + new TextEncoder().encode(r.raw).byteLength, 0)).toBe(REPLAY_STORE_BYTES);
    await expect(store.add(replay)).rejects.toThrow('Replay storage is full');
    expect(await store.list()).toEqual(before);
    await store.remove(before[0].id);
    await store.add(replay);
    expect(await store.list()).toHaveLength(4);
    store.close();
  });
  it('refuses tampered replay recipes before opening a write transaction', async () => {
    const store = await openReplays(new IDBFactory()),
      replay = await replayFixture();
    replay.blueprint.design.parts[0].x++;
    await expect(store.add(replay)).rejects.toThrow('do not match');
    expect(await store.list()).toEqual([]);
    store.close();
  });
  it('explains unavailable browser storage without making preview or export depend on it', async () => {
    const factory = {
      open: () => {
        throw new DOMException('Blocked', 'SecurityError');
      },
    };
    await expect(openReplays(factory as unknown as IDBFactory)).rejects.toThrow('still preview and export');
    expect((await replayFixture()).checkpoint.tick).toBe(8);
  });
});
