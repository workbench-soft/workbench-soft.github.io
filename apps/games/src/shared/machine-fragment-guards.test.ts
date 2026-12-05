import { describe, expect, it } from 'vitest';
import {
  historyRoom,
  historyDo,
  historyView,
  historyEnvelope,
  historyHooks,
  HISTORY_ACTOR,
  HISTORY_PEER,
} from '../../worker/machine-history-fixture.ts';
import { RoomQueue } from '../../worker/machine-room-queue.ts';
import { fragmentDesign, fragmentId, fragmentInsert } from './machine-fragment-fixture.ts';
import { MAX_RUN_TICKS, RUN_BUDGET_MS } from './machine-checkpoint.ts';

describe('Fragment authority, revisions and phases', () => {
  it.each(['delete-parts', 'insert-fragment'] as const)(
    'requires authenticated v1 %s and refuses every non-Edit phase',
    async (operation) => {
      const { session, storage } = await historyRoom(fragmentDesign());
      const command =
        operation === 'delete-parts'
          ? { t: operation, bases: session.record.design.parts.slice(0, 6) }
          : fragmentInsert();
      const envelope = historyEnvelope(session, command),
        before = structuredClone(session.record),
        writes = storage.writes;
      for (const actor of [undefined, 'legacy-socket'])
        expect(await session.versionedEdit(envelope, actor)).toMatchObject({ reason: 'invalid' });
      expect(await session.edit(command)).toBe(false);
      for (const phase of ['paused', 'running', 'victory', 'timeout'] as const) {
        session.sim.reset(session.record.design);
        if (phase === 'paused') session.sim.clock.prepare();
        if (phase === 'victory') session.sim.won = true;
        if (phase === 'timeout') session.sim.clock.restore(fragmentId(99), MAX_RUN_TICKS, RUN_BUDGET_MS);
        if (phase === 'running') session.sim.running = true;
        expect(await session.versionedEdit(envelope, HISTORY_ACTOR)).toMatchObject({ reason: 'invalid' });
      }
      expect(session.record).toEqual(before);
      expect(storage.writes).toBe(writes);
      expect(historyView(session).undoCount).toBe(0);
    },
  );

  it('rejects a stale selection after any peer edit and serializes competing complete deletions', async () => {
    const { session } = await historyRoom(fragmentDesign());
    const command = { t: 'delete-parts', bases: session.record.design.parts.slice(0, 6) };
    const stale = historyEnvelope(session, command),
      peer = session.record.design.parts[6];
    await historyDo(session, { t: 'edit', base: peer, part: { ...peer, x: peer.x + 10 } }, HISTORY_PEER);
    const before = structuredClone(session.record);
    expect(await session.versionedEdit(stale, HISTORY_ACTOR)).toMatchObject({ reason: 'conflict' });
    expect(session.record).toEqual(before);
    const envelope = historyEnvelope(session, command),
      queue = new RoomQueue();
    const results = await Promise.all([
      queue.run(() => session.versionedEdit(envelope, HISTORY_ACTOR)),
      queue.run(() => session.versionedEdit({ ...envelope, commandId: fragmentId(9000) }, HISTORY_PEER)),
    ]);
    expect(results[0]).toMatchObject({ t: 'edit-ack' });
    expect(results[1]).toMatchObject({ t: 'edit-reject', reason: 'conflict' });
    expect(session.record.design.parts).toEqual([{ ...peer, x: peer.x + 10 }]);
  });

  it('replays the exact accepted fragment receipt after simulation Reset and mission replacement', async () => {
    const { session, storage } = await historyRoom(fragmentDesign());
    const envelope = historyEnvelope(session, fragmentInsert()),
      receipt = await session.versionedEdit(envelope, HISTORY_ACTOR);
    await session.transport({ t: 'reset' }, historyHooks);
    await session.transport({ t: 'level', level: -2 }, historyHooks);
    const before = structuredClone(session.record),
      writes = storage.writes;
    expect(await session.versionedEdit(envelope, HISTORY_ACTOR)).toEqual(receipt);
    expect(session.record).toEqual(before);
    expect(storage.writes).toBe(writes);
    expect(historyView(session)).toMatchObject({ undoCount: 0, redoCount: 0 });
  });
});
