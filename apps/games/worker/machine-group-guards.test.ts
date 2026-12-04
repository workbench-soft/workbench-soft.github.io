import { describe, expect, it } from 'vitest';
import { MAX_RUN_TICKS, RUN_BUDGET_MS } from '../src/shared/machine-checkpoint.ts';
import { RoomQueue } from './machine-room-queue.ts';
import {
  historyDo,
  historyEnvelope,
  historyUndo,
  historyView,
  historyId,
  HISTORY_ACTOR,
  HISTORY_PEER,
} from './machine-history-fixture.ts';
import { GROUP_OPERATIONS, groupRoom } from './machine-group-fixture.ts';

describe('Group action authority and conflicts', () => {
  it.each(GROUP_OPERATIONS)('refuses raw, unauthenticated, stale and non-edit-phase %s', async (operation) => {
    const { session, storage, edit } = await groupRoom(operation);
    const envelope = historyEnvelope(session, edit);
    const before = structuredClone(session.record),
      writes = storage.writes;
    expect(await session.edit(edit)).toBe(false);
    for (const actor of [undefined, 'invalid'])
      expect(await session.versionedEdit(envelope, actor)).toMatchObject({ reason: 'invalid' });
    expect(await session.versionedEdit({ ...envelope, expectedRev: before.rev - 1 }, HISTORY_ACTOR)).toMatchObject({
      reason: 'conflict',
    });
    const stale = structuredClone(envelope);
    stale.edit.bases!.at(-1)!.a += 0.2;
    expect(await session.versionedEdit(stale, HISTORY_ACTOR)).toMatchObject({ reason: 'invalid' });
    for (const phase of ['running', 'paused', 'victory', 'timeout']) {
      session.sim.reset(before.design);
      session.sim.running = phase === 'running';
      session.sim.won = phase === 'victory';
      if (phase === 'paused') session.sim.clock.prepare();
      if (phase === 'timeout') session.sim.clock.restore(historyId(1), MAX_RUN_TICKS, RUN_BUDGET_MS);
      expect(session.sim.phase).toBe(phase);
      expect(await session.versionedEdit(envelope, HISTORY_ACTOR)).toMatchObject({ reason: 'invalid' });
    }
    session.sim.running = false;
    expect(session.record).toEqual(before);
    expect(storage.writes).toBe(writes);
    expect(historyView(session).undoCount).toBe(0);
  });

  it.each(GROUP_OPERATIONS)('serializes competing %s submissions into exactly one group commit', async (operation) => {
    const { session, storage, edit } = await groupRoom(operation);
    const envelope = historyEnvelope(session, edit),
      writes = storage.writes;
    const queue = new RoomQueue();
    const results = await Promise.all([
      queue.run(() => session.versionedEdit(envelope, HISTORY_ACTOR)),
      queue.run(() => session.versionedEdit({ ...envelope, commandId: historyId(9) }, HISTORY_PEER)),
    ]);
    expect(results[0]).toMatchObject({ t: 'edit-ack', rev: envelope.expectedRev + 1 });
    expect(results[1]).toMatchObject({ reason: 'conflict', rev: envelope.expectedRev + 1 });
    expect(storage.writes).toBe(writes + 1);
    expect(historyView(session).undoCount).toBe(1);
    expect(historyView(session, HISTORY_PEER).undoCount).toBe(0);
  });

  it.each(GROUP_OPERATIONS)(
    'blocks %s undo after a peer changes a touched part or surviving endpoint',
    async (operation) => {
      const { session, storage, edit } = await groupRoom(operation);
      expect(await historyDo(session, edit)).toMatchObject({ t: 'edit-ack' });
      const id = operation === 'delete-parts' ? 'part-2' : 'copy-0';
      const base = session.record.design.parts.find((part) => part.id === id)!;
      expect(
        await historyDo(session, { t: 'edit', base, part: { ...base, x: base.x + 1 } }, HISTORY_PEER),
      ).toMatchObject({ t: 'edit-ack' });
      const before = structuredClone(session.record),
        writes = storage.writes;
      expect(historyView(session).undo).toMatchObject({ canApply: false, reason: 'changed' });
      expect(await historyUndo(session)).toMatchObject({ reason: 'invalid' });
      expect(session.record).toEqual(before);
      expect(storage.writes).toBe(writes);
    },
  );
});
