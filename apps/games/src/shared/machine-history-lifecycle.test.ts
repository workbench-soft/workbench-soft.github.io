import { describe, expect, it } from 'vitest';
import { MAX_RUN_TICKS, RUN_BUDGET_MS } from './machine-checkpoint.ts';
import {
  historyRoom,
  historyDo,
  historyUndo,
  historyView,
  historyEnvelope,
  historyHooks,
  HISTORY_ACTOR,
  historyId,
} from '../../worker/machine-history-fixture.ts';

describe('History lifecycle boundaries', () => {
  it.each(['paused', 'victory', 'timeout', 'running'])(
    'requires Edit phase for new history commands during %s',
    async (phase) => {
      const { session, storage } = await historyRoom();
      await historyDo(session, { t: 'delete', id: session.record.design.parts[0].id });
      const envelope = historyEnvelope(session, { t: 'history-undo', id: historyView(session).undo!.id });
      if (phase === 'paused') session.sim.clock.prepare();
      if (phase === 'victory') session.sim.won = true;
      if (phase === 'timeout') session.sim.clock.restore(historyId(99), MAX_RUN_TICKS, RUN_BUDGET_MS);
      if (phase === 'running') session.sim.running = true;
      const before = structuredClone(session.record),
        writes = storage.writes;
      expect(await session.versionedEdit(envelope, HISTORY_ACTOR)).toMatchObject({ reason: 'invalid' });
      expect(session.record).toEqual(before);
      expect(storage.writes).toBe(writes);
      session.sim.running = false;
      await session.transport({ t: 'reset' }, historyHooks);
      expect(await historyUndo(session)).toMatchObject({ t: 'edit-ack' });
    },
  );

  it('recovers a committed history receipt after reset and mission replacement', async () => {
    const { session, storage } = await historyRoom();
    await historyDo(session, { t: 'delete', id: session.record.design.parts[0].id });
    const envelope = historyEnvelope(session, { t: 'history-undo', id: historyView(session).undo!.id });
    const ack = await session.versionedEdit(envelope, HISTORY_ACTOR);
    await session.transport({ t: 'level', level: -2 }, historyHooks);
    session.sim.clock.prepare();
    const before = structuredClone(session.record),
      writes = storage.writes;
    expect(await session.versionedEdit(envelope, HISTORY_ACTOR)).toEqual(ack);
    expect(session.record).toEqual(before);
    expect(storage.writes).toBe(writes);
  });

  it('retains history through simulation Reset but clears it on same-level design replacement', async () => {
    const { session } = await historyRoom();
    await historyDo(session, { t: 'delete', id: session.record.design.parts[0].id });
    const head = historyView(session).undo!.id;
    await session.transport({ t: 'reset' }, historyHooks);
    expect(historyView(session).undo?.id).toBe(head);
    expect(await historyUndo(session)).toMatchObject({ t: 'edit-ack' });
    await session.transport({ t: 'level', level: -1 }, historyHooks);
    expect(historyView(session)).toEqual({ actorId: HISTORY_ACTOR, undoCount: 0, redoCount: 0 });
    expect(await historyDo(session, { t: 'history-redo', id: head })).toMatchObject({ reason: 'invalid' });
  });
});
