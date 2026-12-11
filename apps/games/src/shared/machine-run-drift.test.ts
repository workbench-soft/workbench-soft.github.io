import { describe, expect, it } from 'vitest';
import { RunTimebase, RUN_CALLBACK_MS, MAX_STEPS_PER_FRAME } from './machine-run-timebase.ts';
import { RUN_BUDGET_MS, MAX_RUN_TICKS } from './machine-checkpoint.ts';

// W01/E04 drift: a fixed seed of late timer callbacks over a full 120 s run.
function delays(seed: number) {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0;
    const roll = state / 2 ** 32;
    if (roll > 0.995) return RUN_CALLBACK_MS + 250; // a rare stall
    return RUN_CALLBACK_MS + Math.floor(roll * 20) - 4;
  };
}

function run(speed: 0.5 | 1 | 2, seed: number) {
  const clock = new RunTimebase();
  clock.speed = speed;
  clock.prepare();
  const next = delays(seed);
  let wall = 0;
  let maxPending = 0;
  while (!clock.expired) {
    const ms = next();
    wall += ms;
    clock.accrue(ms);
    maxPending = Math.max(maxPending, clock.pendingSteps);
    clock.tick += clock.availableSteps;
  }
  return { clock, wall, maxPending };
}

describe('Kinetic fixed-step drift under late timers', () => {
  it.each([1, 7, 42])('keeps 1x ticks on the wall clock for a full run (seed %i)', (seed) => {
    const { clock, wall, maxPending } = run(1, seed);
    expect(clock.elapsedMs).toBe(RUN_BUDGET_MS);
    expect(wall).toBeGreaterThanOrEqual(RUN_BUDGET_MS);
    // At 1x the 120 s budget ends the run; every whole demanded tick is stepped.
    expect(Math.abs(clock.tick - (RUN_BUDGET_MS * 60) / 1000)).toBeLessThanOrEqual(1);
    expect(clock.pendingSteps).toBeLessThanOrEqual(1);
    // A 283 ms stall needs about 17 ticks, so catch-up stays within the overload limit.
    expect(maxPending).toBeLessThan(60);
  });

  it('keeps half-speed demand exact and lets 2x reach the tick cap without debt', () => {
    const half = run(0.5, 3).clock;
    expect(Math.abs(half.tick - (RUN_BUDGET_MS * 30) / 1000)).toBeLessThanOrEqual(1);
    const fast = run(2, 3).clock;
    expect(fast.tick).toBe(MAX_RUN_TICKS);
    expect(fast.elapsedMs).toBeLessThanOrEqual(RUN_BUDGET_MS);
  });

  it('never steps more than the per-callback cap', () => {
    const clock = new RunTimebase();
    clock.prepare();
    clock.accrue(1000);
    expect(clock.availableSteps).toBe(MAX_STEPS_PER_FRAME);
  });
});
