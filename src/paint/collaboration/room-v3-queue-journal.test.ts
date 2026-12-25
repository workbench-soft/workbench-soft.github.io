import { openDB } from 'idb';
import { expect, it, vi } from 'vitest';
import { v2Id } from './document-v2-fixture';
import { roomV3DraftKey } from './room-v3-draft';
import { prepareRoomV3Raster } from './room-v3-prepare-raster';
import { queueFixture, queuedStroke } from './room-v3-queue-fixture';
import { maxQueuedBytes, maxQueuedStrokes, queueFits, type QueuedStroke } from './room-v3-queue-types';

it('keeps strokes in order across a killed tab and stores one document per revision', async () => {
  const f = await queueFixture();
  let journal = await f.open();
  await journal.saveCheckpoint(f.state(1));
  for (const index of [0, 1, 2]) await journal.addQueued(queuedStroke(index), 'document at 1');
  journal.close();
  journal = await f.open();
  const queue = await journal.readQueue();
  expect(queue.map(({ order, id }) => [order, id])).toEqual([0, 1, 2].map((index) => [index + 1, v2Id(700 + index)]));
  expect(await journal.recoverySummary()).toEqual({ pending: 3, checkpoint: true, rejected: false });
  await journal.removeQueued(queue[0]!);
  expect(await journal.queueBase(1)).toBe('document at 1');
  await journal.removeQueued(queue[1]!);
  await journal.removeQueued(queue[2]!);
  expect(await journal.queueBase(1)).toBeUndefined();
  await journal.addQueued(queuedStroke(3), 'document at 1');
  await journal.forget();
  expect([await journal.readQueue(), await journal.queueBase(1)]).toEqual([[], undefined]);
  journal.close();
});

it('refuses a stroke for another generation, and keeps the queue out of a new one', async () => {
  const f = await queueFixture();
  const journal = await f.open();
  await expect(journal.addQueued(queuedStroke(0), 'base')).rejects.toMatchObject({ code: 'conflict' });
  await journal.saveCheckpoint(f.state(1));
  await expect(journal.addQueued({ ...queuedStroke(0), epoch: 2 }, 'base')).rejects.toMatchObject({ code: 'conflict' });
  await expect(journal.addQueued(queuedStroke(0, 9, 2), 'base')).rejects.toMatchObject({ code: 'conflict' });
  await journal.addQueued(queuedStroke(0), 'base');
  await expect(journal.saveCheckpoint({ ...f.state(2), epoch: 2 })).rejects.toMatchObject({ code: 'conflict' });
  expect(await journal.readQueue()).toHaveLength(1);
  journal.close();
});

it('stops at the stroke and byte limits, and reports a full disk as storage', async () => {
  const stored = queuedStroke(0) as QueuedStroke;
  expect(queueFits(Array(maxQueuedStrokes - 1).fill(stored), queuedStroke(1))).toBe(true);
  expect(queueFits(Array(maxQueuedStrokes).fill(stored), queuedStroke(1))).toBe(false);
  const large = { pixelCount: 8, runs: [{ start: 0, rgba: { byteLength: maxQueuedBytes } as Uint8Array }] };
  expect(queueFits([], { ...queuedStroke(1), patch: large })).toBe(false);

  const f = await queueFixture();
  const journal = await f.open();
  await journal.saveCheckpoint(f.state(1));
  await journal.addQueued(queuedStroke(0), 'base');
  const full = vi.spyOn(IDBObjectStore.prototype, 'add').mockImplementation(() => {
    throw new DOMException('Disk is full', 'QuotaExceededError');
  });
  await expect(journal.addQueued(queuedStroke(1), 'base')).rejects.toMatchObject({ code: 'storage' });
  full.mockRestore();
  expect((await journal.readQueue()).map(({ id }) => id)).toEqual([v2Id(700)]);
  journal.close();
});

it('opens a version 6 journal and keeps its one saved request', async () => {
  const f = await queueFixture();
  const { epoch, revision, layerId, patch, id } = queuedStroke(0);
  const input = { epoch, revision, layerId, patch };
  const draft = prepareRoomV3Raster({ ...f, state: f.state(1), input, id, assertCurrent: () => {} });
  const key = roomV3DraftKey(f.identity);
  const old = await openDB(f.name, 6, {
    upgrade(db) {
      db.createObjectStore('pending', { keyPath: 'key' });
      for (const name of ['history', 'checkpoint', 'rasterHistory', 'generation', 'layerHistory'])
        db.createObjectStore(name);
    },
  });
  await old.put('pending', { key, draft });
  old.close();
  const journal = await f.open();
  expect((await journal.read())?.draft).toEqual(draft);
  expect(await journal.readQueue()).toEqual([]);
  journal.close();
});
