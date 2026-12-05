import { describe, expect, it } from 'vitest';
import { arrange, arrangementParts } from '../src/shared/machine-arrange-fixture.ts';
import { MAX_RUN_TICKS, RUN_BUDGET_MS } from '../src/shared/machine-checkpoint.ts';
import { RoomQueue } from './machine-room-queue.ts';
import {
  historyRoom,
  historyEnvelope,
  historyId,
  historyDo,
  historyUndo,
  historyView,
  HISTORY_ACTOR,
  HISTORY_PEER,
} from './machine-history-fixture.ts';

describe('Arrangement authority and exact group preconditions', () => {
  it('rejects raw, unauthenticated, stale and non-Edit arrangements without writes', async () => {
    const { session, storage } = await historyRoom({ parts: arrangementParts(), links: [] });
    const edit = arrange(session.record.design.parts, { t: 'rotate', angle: 1 }),
      envelope = historyEnvelope(session, edit),
      before = structuredClone(session.record),
      writes = storage.writes;
    expect(await session.edit(edit)).toBe(false);
    for (const actor of [undefined, 'invalid'])
      expect(await session.versionedEdit(envelope, actor)).toMatchObject({ reason: 'invalid' });
    expect(await session.versionedEdit({ ...envelope, expectedRev: 4 }, HISTORY_ACTOR)).toMatchObject({
      reason: 'conflict',
    });
    const stale = structuredClone(envelope);
    stale.edit.bases!.at(-1)!.a += 0.1;
    expect(await session.versionedEdit(stale, HISTORY_ACTOR)).toMatchObject({ reason: 'invalid' });
    for (const phase of ['running', 'paused', 'victory', 'timeout']) {
      session.sim.reset(before.design);
      session.sim.running = phase === 'running';
      session.sim.won = phase === 'victory';
      if (phase === 'paused') session.sim.clock.prepare();
      if (phase === 'timeout') session.sim.clock.restore(historyId(1), MAX_RUN_TICKS, RUN_BUDGET_MS);
      expect(await session.versionedEdit(envelope, HISTORY_ACTOR)).toMatchObject({ reason: 'invalid' });
    }
    session.sim.running = false;
    expect(session.record).toEqual(before);
    expect(storage.writes).toBe(writes);
  });
  it('allows one competing arrangement and never overwrites a later peer change during Undo', async () => {
    const { session, storage } = await historyRoom({ parts: arrangementParts(), links: [] });
    const envelope = historyEnvelope(session, arrange(session.record.design.parts, { t: 'rotate', angle: 1 })),
      queue = new RoomQueue(),
      writes = storage.writes;
    const outcomes = await Promise.all([
      queue.run(() => session.versionedEdit(envelope, HISTORY_ACTOR)),
      queue.run(() => session.versionedEdit({ ...envelope, commandId: historyId(9) }, HISTORY_PEER)),
    ]);
    expect(outcomes[0]).toMatchObject({ t: 'edit-ack' });
    expect(outcomes[1]).toMatchObject({ reason: 'conflict' });
    expect(storage.writes).toBe(writes + 1);
    const base = session.record.design.parts[0];
    await historyDo(session, { t: 'edit', base, part: { ...base, x: base.x + 1 } }, HISTORY_PEER);
    const before = structuredClone(session.record);
    expect(historyView(session).undo).toMatchObject({ canApply: false, reason: 'changed' });
    expect(await historyUndo(session)).toMatchObject({ reason: 'invalid' });
    expect(session.record).toEqual(before);
  });
});
