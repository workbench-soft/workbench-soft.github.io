import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MAX_STEPS_PER_FRAME, RunClock } from '../../worker/machine-run-clock.ts';
import { MAX_RUN_TICKS, RUN_BUDGET_MS } from './machine-checkpoint.ts';

describe('Kinetic fixed-step scheduling', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('catches up after a delayed frame without changing the fixed tick count', () => {
    const clock = new RunClock();
    clock.start();
    vi.setSystemTime(100);
    expect(clock.stepsForFrame()).toBe(6);
    clock.tick += 6;
    vi.setSystemTime(200);
    expect(clock.stepsForFrame()).toBe(6);
    clock.tick += 6;
    expect(clock.pendingSteps).toBe(0);
    expect(clock.stepsForFrame()).toBe(0);
  });

  it('bounds each callback and drains the backlog without dropping ticks', () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const clock = new RunClock();
    clock.start();
    vi.setSystemTime(1000);
    expect(clock.pendingSteps).toBe(60);
    for (let i = 0; i < 8; i++) {
      const steps = clock.stepsForFrame();
      expect(steps).toBeLessThanOrEqual(MAX_STEPS_PER_FRAME);
      clock.tick += steps;
    }
    expect(clock.tick).toBe(60);
    expect(clock.pendingSteps).toBe(0);
    expect(warning).toHaveBeenCalledTimes(1);
  });

  it('does not accrue paused time or extend the restored run budget', () => {
    const clock = new RunClock();
    clock.restore('restored-run', 60, 1000);
    vi.setSystemTime(5000);
    expect(clock.pendingSteps).toBe(0);
    clock.start();
    vi.setSystemTime(5100);
    expect(clock.stepsForFrame()).toBe(6);
    clock.tick += 6;
    clock.stop();
    vi.setSystemTime(9000);
    expect(clock.elapsedMs).toBe(1100);
    clock.restore('restored-run', MAX_RUN_TICKS - 2, RUN_BUDGET_MS - 20);
    clock.start();
    vi.setSystemTime(9020);
    expect(clock.expired).toBe(true);
    expect(clock.stepsForFrame()).toBe(2);
  });
});
