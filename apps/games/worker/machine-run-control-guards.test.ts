import { afterEach, describe, expect, it, vi } from 'vitest';
import { runRoom, runEnvelope, runHooks, RUN_ACTOR, RUN_PEER, runId } from './machine-run-control-fixture.ts';
import { RoomQueue } from './machine-room-queue.ts';
import { MAX_RUN_TICKS, RUN_BUDGET_MS } from '../src/shared/machine-checkpoint.ts';

afterEach(() => vi.useRealTimers());
describe('Run control authority and stale state', () => {
  it('rejects unauthenticated, stale run/revision/tick and terminal controls without writes', async () => {
    const { session, storage } = await runRoom();
    const command = runEnvelope(session),
      writes = storage.writes;
    for (const actor of [undefined, 'socket'])
      expect(await session.runCommand(command, actor, runHooks)).toMatchObject({ reason: 'invalid' });
    for (const patch of [
      { expectedRev: 0 },
      { expectedControlRev: 8 },
      { runId: runId(9) },
      { op: { t: 'step' as const, expectedTick: 1 } },
    ])
      expect(await session.runCommand({ ...command, ...patch }, RUN_ACTOR, runHooks)).toMatchObject({
        reason: 'conflict',
      });
    expect(storage.writes).toBe(writes);
    session.sim.clock.restore(runId(3), MAX_RUN_TICKS, RUN_BUDGET_MS);
    for (const op of [
      { t: 'step' as const, expectedTick: MAX_RUN_TICKS },
      { t: 'speed' as const, speed: 2 as const },
    ])
      expect(await session.runCommand(runEnvelope(session, op), RUN_ACTOR, runHooks)).toMatchObject({
        reason: 'invalid',
      });
    expect(storage.writes).toBe(writes);
  });
  it('allows one competing Step and rejects the other original rendered cursor', async () => {
    const { session } = await runRoom();
    const a = runEnvelope(session),
      b = runEnvelope(session),
      queue = new RoomQueue();
    const results = await Promise.all([
      queue.run(() => session.runCommand(a, RUN_ACTOR, runHooks)),
      queue.run(() => session.runCommand(b, RUN_PEER, runHooks)),
    ]);
    expect(results[0]).toMatchObject({ t: 'run-ack', tick: 1 });
    expect(results[1]).toMatchObject({ reason: 'conflict' });
    expect(session.sim.clock.tick).toBe(1);
  });
  it('legacy Play/Pause ABA invalidates a stale rendered Step without changing design revision', async () => {
    vi.useFakeTimers();
    const { session } = await runRoom();
    await session.runCommand(runEnvelope(session), RUN_ACTOR, runHooks);
    const stale = runEnvelope(session),
      designRev = session.record.rev;
    await session.transport({ t: 'play' }, runHooks, RUN_ACTOR);
    expect(await session.runCommand(runEnvelope(session), RUN_ACTOR, runHooks)).toMatchObject({ reason: 'invalid' });
    await session.transport({ t: 'pause' }, runHooks, RUN_ACTOR);
    expect(session.record.rev).toBe(designRev);
    expect(session.sim.clock.tick).toBe(1);
    expect(await session.runCommand(stale, RUN_ACTOR, runHooks)).toMatchObject({ reason: 'conflict' });
  });
});
