import { expect, it } from 'vitest';
import { HISTORY_ACTOR, HISTORY_PEER, historyEnvelope, historyRoom } from './machine-history-fixture.ts';
import { RoomQueue } from './machine-room-queue.ts';

it('rejects a concurrent solid placement into the same spot without a write or revision', async () => {
  const { session, storage } = await historyRoom();
  const queue = new RoomQueue();
  const placement = (id: string) => ({
    ...historyEnvelope(session, { t: 'put', part: { id, kind: 'ball', x: 100, y: 100, a: 0 } }),
    allowConcurrentPlacement: true as const,
  });
  const a = placement('concurrent-a');
  const b = placement('concurrent-b');
  const results = await Promise.all([
    queue.run(() => session.versionedEdit(a, HISTORY_ACTOR)),
    queue.run(() => session.versionedEdit(b, HISTORY_PEER)),
  ]);
  expect(results).toMatchObject([
    { t: 'edit-ack', rev: a.expectedRev + 1 },
    { t: 'edit-reject', reason: 'conflict', rev: a.expectedRev + 1 },
  ]);
  expect(session.record.design.parts.some(({ id }) => id === 'concurrent-b')).toBe(false);
  const writes = storage.writes;
  expect(await session.versionedEdit(b, HISTORY_PEER)).toEqual(results[1]);
  expect(storage.writes).toBe(writes);
});

it('refuses occupied fresh placements, but acknowledges a previously accepted receipt', async () => {
  const { session, storage } = await historyRoom();
  const placement = (id: string, x = 100) => ({
    ...historyEnvelope(session, { t: 'put', part: { id, kind: 'ball', x, y: 100, a: 0 } }),
    allowConcurrentPlacement: true as const,
  });
  const accepted = placement('fresh-a');
  const ack = await session.versionedEdit(accepted, HISTORY_ACTOR);
  expect(ack).toMatchObject({ t: 'edit-ack' });
  const before = structuredClone(session.record);
  const writes = storage.writes;
  const overlap = placement('fresh-b');
  expect(await session.versionedEdit(overlap, HISTORY_PEER)).toMatchObject({
    t: 'edit-reject',
    reason: 'invalid',
    rev: before.rev,
  });
  expect(await session.versionedEdit(accepted, HISTORY_ACTOR)).toEqual(ack);
  expect(session.record).toEqual(before);
  expect(storage.writes).toBe(writes);
  expect(await session.versionedEdit(placement('fresh-clear', 160), HISTORY_PEER)).toMatchObject({ t: 'edit-ack' });
});
