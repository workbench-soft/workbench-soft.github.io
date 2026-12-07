import { afterEach, expect, it, vi } from 'vitest';
import { RUN_CALLBACK_MS } from '../src/shared/machine-run-timebase.ts';
import { MAX_RUN_TICKS } from '../src/shared/machine-checkpoint.ts';
import { LocalRun } from '../src/kinetic/local-run.ts';
import { localRunProject } from '../src/kinetic/local-run-test-fixture.ts';
import { runRoom, runEnvelope, runHooks, RUN_ACTOR, restartRun } from './machine-run-control-fixture.ts';
import { CHECKPOINT_KEY } from './machine-checkpoint-storage.ts';

afterEach(() => vi.useRealTimers());
it('stops and checkpoints the exact final 2× tick in the same callback as the local run', async () => {
  vi.useFakeTimers();
  vi.setSystemTime(0);
  const draft = localRunProject(),
    local = new LocalRun(draft);
  const { session, storage } = await runRoom(draft.backup.design);
  const writes: Promise<void>[] = [];
  const hooks = {
    ...runHooks,
    changed: vi.fn<() => void>(() => {
      writes.push(session.transition());
    }),
  };
  local.setSpeed(2);
  local.play();
  await session.runCommand(runEnvelope(session, { t: 'speed', speed: 2 }), RUN_ACTOR, hooks);
  await session.transport({ t: 'play' }, hooks, RUN_ACTOR);
  for (let frame = 0; frame < 4000 && local.phase === 'running'; frame++) {
    vi.advanceTimersByTime(RUN_CALLBACK_MS);
    local.advance(RUN_CALLBACK_MS);
  }
  expect(local.phase).toBe('timeout');
  expect(session.sim.phase).toBe('timeout');
  expect(session.sim.running).toBe(false);
  expect(session.sim.clock.tick).toBe(MAX_RUN_TICKS);
  expect(local.tick).toBe(MAX_RUN_TICKS);
  expect(session.sim.clock.timing()).toEqual(local.timing());
  expect(session.sim.live).toEqual(local.live);
  expect(hooks.changed).toHaveBeenCalledOnce();
  await Promise.all(writes);
  expect(session.controls.revision).toBe(local.controlRev);
  expect(storage.values.get(CHECKPOINT_KEY)).toMatchObject({ phase: 'timeout', tick: MAX_RUN_TICKS });
  const restored = await restartRun(storage);
  expect(restored.sim.phase).toBe('timeout');
  expect(restored.sim.clock.tick).toBe(MAX_RUN_TICKS);
});
