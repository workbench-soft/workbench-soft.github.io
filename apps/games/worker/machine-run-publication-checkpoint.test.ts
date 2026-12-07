import { afterEach, expect, it, vi } from 'vitest';
import { RUN_ACTOR } from './machine-run-control-fixture.ts';
import { publicationGate, publicationRoom } from './machine-run-publication-fixture.ts';

afterEach(() => vi.useRealTimers());

it('publishes only rollback after a blocked periodic checkpoint and overlapping automatic victory both fail', async () => {
  vi.useFakeTimers();
  const { session, storage, queue, hooks, sent, failures } = await publicationRoom();
  await session.transport({ t: 'play' }, hooks, RUN_ACTOR);
  sent.length = 0;
  const started = publicationGate(),
    write = publicationGate();
  storage.pending = write.promise;
  storage.started = () => started.resolve();
  hooks.checkpoint?.();
  await started.promise;
  vi.advanceTimersByTime(70);
  expect(session.sim.won).toBe(true);
  expect(session.record.won).toBe(false);
  storage.fail = true;
  write.resolve();
  await queue.run(() => undefined);
  expect(failures).toEqual([
    { tick: 1, pendingVictory: true },
    { tick: 0, pendingVictory: false },
  ]);
  const states = sent.filter(({ message }) => message.t === 'state');
  expect(states).toHaveLength(1);
  expect(states[0].message).toMatchObject({
    rev: 5,
    won: false,
    runControl: { controlRev: 1, tick: 0, phase: 'paused' },
    live: session.sim.live,
  });
});
