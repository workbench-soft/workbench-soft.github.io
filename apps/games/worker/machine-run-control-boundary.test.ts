import { afterEach, expect, it, vi } from 'vitest';
import { RUN_BUDGET_MS } from '../src/shared/machine-checkpoint.ts';
import { runRoom, runEnvelope, runHooks, RUN_ACTOR, restartRun } from './machine-run-control-fixture.ts';
import { CHECKPOINT_KEY } from './machine-checkpoint-storage.ts';

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});
it('persists a timeout reached while freezing a speed change instead of leaving an unrecorded transition', async () => {
  vi.useFakeTimers();
  vi.setSystemTime(0);
  const { session, storage } = await runRoom();
  await session.transport({ t: 'play' }, runHooks, RUN_ACTOR);
  vi.setSystemTime(RUN_BUDGET_MS - 1);
  const command = runEnvelope(session, { t: 'speed', speed: 2 });
  const stop = session.sim.stop.bind(session.sim);
  vi.spyOn(session.sim, 'stop').mockImplementationOnce(() => {
    vi.setSystemTime(RUN_BUDGET_MS);
    stop();
  });
  expect(await session.runCommand(command, RUN_ACTOR, runHooks)).toMatchObject({
    t: 'run-reject',
    reason: 'invalid',
    controlRev: 2,
  });
  expect(session.sim.phase).toBe('timeout');
  expect(session.sim.clock.speed).toBe(1);
  expect(storage.values.get(CHECKPOINT_KEY)).toMatchObject({ phase: 'timeout', controlRev: 2 });
  const restored = await restartRun(storage);
  expect(restored.sim.phase).toBe('timeout');
  expect(restored.controls.revision).toBe(2);
});
