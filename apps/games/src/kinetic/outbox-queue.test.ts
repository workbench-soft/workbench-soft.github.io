import { IDBFactory } from 'fake-indexeddb';
import { describe, expect, it } from 'vitest';
import { openOutbox } from './outbox-storage.ts';
import { appendQueue, decodeQueue, QUEUE_LIMIT, rebaseNext, settleQueue } from './outbox-queue.ts';
import { actor, entry, ids, room } from './outbox-queue-test-support.ts';
import { openOutboxDatabase, PENDING } from './outbox-idb.ts';

const ack = (n: number, rev: number) => ({ t: 'edit-ack', commandId: ids[n], rev }) as const;

describe('Kinetic multi-command outbox queue (PRG-S04)', () => {
  it('appends in order up to the limit and only onto the queue this tab saw', () => {
    let queue = [entry(0)];
    queue = appendQueue(queue, entry(1), [ids[0]])!;
    expect(queue.map((item) => item.command.commandId)).toEqual([ids[0], ids[1]]);
    expect(appendQueue(queue, entry(2), [ids[0]])).toBeUndefined();
    const full = Array.from({ length: QUEUE_LIMIT }, (_, i) => entry(i));
    expect(
      appendQueue(
        full,
        entry(QUEUE_LIMIT),
        full.map((item) => item.command.commandId),
      ),
    ).toBeUndefined();
  });

  it('rebases the next command only when the ack lands right after the expected revision', () => {
    expect(rebaseNext(entry(1, 3), entry(0, 5).command, ack(0, 6)).command.expectedRev).toBe(6);
    expect(rebaseNext(entry(1, 3), entry(0, 5).command, ack(0, 8)).command.expectedRev).toBe(3);
    const next = settleQueue([entry(0), entry(1, 9), entry(2, 10)], ids[0], ack(0, 6));
    expect(next?.queue.map((item) => item.command.expectedRev)).toEqual([6, 10]);
  });

  it('turns a conflict and every command behind it into recoverable drafts', () => {
    const reject = { t: 'edit-reject', commandId: ids[0], rev: 6, reason: 'conflict' } as const;
    const result = settleQueue([entry(0), entry(1), entry(2)], ids[0], reject);
    expect(result?.queue).toEqual([]);
    expect(result?.drafts.map((draft) => [draft.receipt.commandId, draft.cause])).toEqual([
      [ids[0], undefined],
      [ids[1], 'dependent'],
      [ids[2], 'dependent'],
    ]);
    expect(result?.drafts[2].receipt.rev).toBe(7);
    expect(settleQueue([entry(0)], ids[1], reject)).toBeUndefined();
  });

  it('persists the queue across reload and reads single-command records from earlier builds', async () => {
    const factory = new IDBFactory();
    const db = await openOutboxDatabase(factory);
    const legacy = entry(0);
    const write = db.transaction(PENDING, 'readwrite');
    write.objectStore(PENDING).put(legacy, room + ':' + actor);
    await new Promise((resolve) => write.addEventListener('complete', resolve));
    db.close();
    const first = await openOutbox(factory);
    expect(await first.readQueue(room, actor)).toEqual([legacy]);
    expect(await first.stage(entry(1), [ids[0]])).toBe(true);
    expect(await first.stage(entry(2), [ids[0]])).toBe(false);
    first.close();
    const reopened = await openOutbox(factory);
    try {
      expect((await reopened.readQueue(room, actor)).map((item) => item.command.commandId)).toEqual([ids[0], ids[1]]);
      expect(await reopened.settle(room, actor, ids[1], ack(1, 7))).toBe(false);
      expect(await reopened.settle(room, actor, ids[0], ack(0, 6))).toBe(true);
      expect((await reopened.read(room, actor))?.command.commandId).toBe(ids[1]);
      const reject = { t: 'edit-reject', commandId: ids[1], rev: 9, reason: 'invalid' } as const;
      expect(await reopened.settle(room, actor, ids[1], reject)).toBe(true);
      expect(await reopened.readQueue(room, actor)).toEqual([]);
      expect(decodeQueue(undefined)).toEqual([]);
    } finally {
      reopened.close();
    }
  });
});
