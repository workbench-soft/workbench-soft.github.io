import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OVERLOAD_CALLBACKS, RunClock } from '../../worker/machine-run-clock.ts';
import { MachineSimulation } from '../../worker/machine-simulation.ts';
import type { RunHooks } from '../../worker/machine-run-hooks.ts';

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
    for (let i = 0; i < OVERLOAD_CALLBACKS - 1; i++) expect(clock.overloaded()).toBe(false);
    clock.tick = 60;
    expect(clock.overloaded()).toBe(false);
    vi.setSystemTime(2000);
    for (let i = 0; i < OVERLOAD_CALLBACKS - 1; i++) expect(clock.overloaded()).toBe(false);
    expect(clock.overloaded()).toBe(true);
    clock.stop();
    clock.start();
    expect(clock.overloaded()).toBe(false);
    expect(clock.tick).toBe(60);
  });

  it('pauses and requests durable checkpoint without discarding unprocessed ticks', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const sim = new MachineSimulation();
    const design = { parts: [], links: [] };
    const changed = vi.fn<RunHooks['changed']>();
    const broadcast = vi.fn<RunHooks['broadcast']>();
    const hooks: RunHooks = { hasPeers: () => true, changed, broadcast, victory: vi.fn<RunHooks['victory']>() };
    sim.reset(design);
    sim.play(design, -1, hooks);
    vi.setSystemTime(10000);
    // Drive individual delayed callbacks with a fake clock; physics is still bounded.
    for (let i = 0; i < OVERLOAD_CALLBACKS; i++) vi.advanceTimersByTime(67);
    expect(sim.phase).toBe('paused');
    expect(sim.clock.tick).toBe(8 * (OVERLOAD_CALLBACKS - 1));
    expect(sim.clock.pendingSteps).toBeGreaterThan(60);
    expect(changed).toHaveBeenCalledTimes(1);
    expect(broadcast).toHaveBeenCalledWith(
      expect.objectContaining({ t: 'notice', message: expect.stringContaining('server overload') }),
    );
    vi.advanceTimersByTime(1000);
    expect(sim.clock.tick).toBe(8 * (OVERLOAD_CALLBACKS - 1));
  });
});
