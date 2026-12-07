import { describe, expect, it } from 'vitest';
import { RunTimebase, TICK_DEMAND, OVERLOAD_CALLBACKS } from './machine-run-timebase.ts';
import { MAX_RUN_TICKS, RUN_BUDGET_MS } from './machine-checkpoint.ts';

describe('Fixed-step speed scheduling', () => {
  it.each([0.25, 0.5, 1, 2] as const)('schedules %s× without changing the physics tick', (speed) => {
    const clock = new RunTimebase();
    clock.speed = speed;
    for (let i = 0; i < 100; i++) clock.accrue(10);
    expect(clock.pendingSteps).toBe(60 * speed);
    expect(clock.elapsedMs).toBe(1000);
    expect(clock.availableSteps).toBeLessThanOrEqual(8);
  });
  it('changes only future demand and retains the paused fractional tick through a manual Step', () => {
    const clock = new RunTimebase();
    clock.accrue(25);
    clock.tick = 1;
    clock.manualStep();
    expect(clock.tick).toBe(2);
    expect(clock.timing().demandUnits).toBe(2.5 * TICK_DEMAND);
    expect(clock.elapsedMs).toBe(25);
    clock.speed = 0.5;
    clock.accrue(50);
    expect(clock.pendingSteps).toBe(2);
    clock.speed = 2;
    clock.accrue(25);
    expect(clock.pendingSteps).toBe(5);
    expect(clock.elapsedMs).toBe(100);
  });
  it('preserves debt on Step and restart rather than making Resume wait for wall time', () => {
    const clock = new RunTimebase();
    clock.accrue(100);
    clock.tick = 3;
    clock.manualStep();
    const restored = new RunTimebase();
    restored.restore(clock.runId, clock.tick, clock.elapsedMs, clock.timing());
    expect(restored.tick).toBe(4);
    expect(restored.pendingSteps).toBe(3);
    restored.accrue(25);
    expect(restored.pendingSteps).toBe(4);
    expect(restored.timing()).toEqual({ speed: 1, elapsedUs: 125000, demandUnits: 8.5 * TICK_DEMAND });
  });
  it('bounds slow active time, fast tick demand, and step-only runs independently', () => {
    const slow = new RunTimebase();
    slow.speed = 0.25;
    slow.accrue(RUN_BUDGET_MS + 500);
    expect(slow.expired).toBe(true);
    expect(slow.pendingSteps).toBe(1800);
    const manual = new RunTimebase();
    for (let i = 0; i < MAX_RUN_TICKS; i++) expect(manual.manualStep()).toBe(true);
    expect(manual.elapsedMs).toBe(0);
    expect(manual.manualStep()).toBe(false);
    const fast = new RunTimebase();
    fast.speed = 2;
    fast.accrue(RUN_BUDGET_MS);
    expect(fast.pendingSteps).toBe(MAX_RUN_TICKS);
  });
  it('pauses only sustained overload and retains all bounded debt for resumption', () => {
    const clock = new RunTimebase();
    clock.accrue(1000);
    for (let i = 0; i < OVERLOAD_CALLBACKS - 1; i++) expect(clock.isOverloaded()).toBe(false);
    expect(clock.isOverloaded()).toBe(true);
    clock.resumed();
    expect(clock.isOverloaded()).toBe(false);
    expect(clock.pendingSteps).toBe(60);
    expect(clock.elapsedMs).toBe(1000);
  });
});
