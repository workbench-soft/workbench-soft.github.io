import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OVERLOAD_CALLBACKS, OVERLOAD_PENDING_TICKS, RUN_CALLBACK_MS } from '../src/shared/machine-run-timebase.ts';
import { RunClock, MAX_STEPS_PER_FRAME } from './machine-run-clock.ts';
import { RUN_ACTOR, restartRun, runDesign } from './machine-run-control-fixture.ts';
import { publicationRoom } from './machine-run-publication-fixture.ts';

describe('Kinetic sustained overload policy', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('ignores a brief backlog and resets the streak after recovery or resume', () => {
    const clock = new RunClock();
    clock.start();
    vi.setSystemTime(1000);
    for (let i = 0; i < OVERLOAD_CALLBACKS - 1; i++) expect(clock.isOverloaded()).toBe(false);
    clock.tick = 60;
    expect(clock.isOverloaded()).toBe(false);
    vi.setSystemTime(2000);
    for (let i = 0; i < OVERLOAD_CALLBACKS - 1; i++) expect(clock.isOverloaded()).toBe(false);
    expect(clock.isOverloaded()).toBe(true);
    clock.stop();
    clock.start();
    expect(clock.isOverloaded()).toBe(false);
    expect(clock.tick).toBe(60);
  });

  it('pauses, publishes and restores the exact committed tick and outstanding physics debt', async () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { session, storage, queue, hooks, sent, failures } = await publicationRoom(runDesign, -1);
    const sim = session.sim;
    await session.transport({ t: 'play' }, hooks, RUN_ACTOR);
    expect(sim.running).toBe(true);
    vi.setSystemTime(10_000);
    for (let i = 0; i < OVERLOAD_CALLBACKS; i++) vi.advanceTimersByTime(RUN_CALLBACK_MS);
    await queue.run(() => undefined);
    expect(sim.phase).toBe('paused');
    expect(sim.clock.tick).toBe(MAX_STEPS_PER_FRAME * (OVERLOAD_CALLBACKS - 1));
    expect(sim.clock.pendingSteps).toBeGreaterThan(OVERLOAD_PENDING_TICKS);
    expect(failures).toEqual([]);
    expect(warning.mock.calls.filter(([message]) => message === 'KINETIC_RUN_OVERLOAD')).toHaveLength(1);
    expect(sent.map(({ message }) => message)).toContainEqual(
      expect.objectContaining({ t: 'notice', message: expect.stringContaining('fell behind') }),
    );
    expect(sent.map(({ message }) => message)).toContainEqual(
      expect.objectContaining({
        t: 'state',
        runControl: expect.objectContaining({ phase: 'paused', tick: sim.clock.tick }),
      }),
    );
    const restored = await restartRun(storage);
    expect(restored.sim.phase).toBe('paused');
    expect(restored.sim.clock.runId).toBe(sim.clock.runId);
    expect(restored.sim.clock.tick).toBe(sim.clock.tick);
    expect(restored.sim.clock.timing()).toEqual(sim.clock.timing());
    expect(restored.sim.clock.pendingSteps).toBe(sim.clock.pendingSteps);
    vi.advanceTimersByTime(1000);
    expect(sim.clock.tick).toBe(MAX_STEPS_PER_FRAME * (OVERLOAD_CALLBACKS - 1));
  });
});
