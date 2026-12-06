import { afterEach, describe, expect, it, vi } from 'vitest';
import { LocalRun } from './local-run.ts';
import { localRunProject } from './local-run-test-fixture.ts';
import { MachineSimulation } from '../../worker/machine-simulation.ts';
import { advanceRun } from '../shared/machine-run-lifecycle.ts';
import { runHooks } from '../../worker/machine-run-control-fixture.ts';

afterEach(() => vi.useRealTimers());
describe('Local and room Step/speed parity', () => {
  it.each([0.25, 0.5, 1, 2] as const)('matches the authoritative fixed ticks and physical state at%s×', (speed) => {
    vi.useFakeTimers();
    const draft = localRunProject(),
      local = new LocalRun(draft),
      room = new MachineSimulation();
    room.reset(draft.backup.design);
    local.setSpeed(speed);
    room.clock.speed = speed;
    local.play();
    room.play(draft.backup.design, -1, runHooks);
    for (let i = 0; i < 20; i++) {
      vi.advanceTimersByTime(66);
      local.advance(66);
    }
    room.stop();
    local.pause();
    expect(local.tick).toBe(room.clock.tick);
    expect(local.timing()).toEqual(room.clock.timing());
    expect(local.live).toEqual(room.live);
    expect(local.step()).toBe(true);
    room.clock.manualStep();
    advanceRun(room.live, draft.backup.design, -1);
    expect(local.live).toEqual(room.live);
    expect(local.timing()).toEqual(room.clock.timing());
  });
  it('rejects Step while running and invalid or terminal rates without changing its control cursor', () => {
    const run = new LocalRun(localRunProject());
    expect(run.setSpeed(3 as 1)).toBe(false);
    expect(run.controlRev).toBe(0);
    run.play();
    const cursor = run.controlRev;
    expect(run.step()).toBe(false);
    expect(run.controlRev).toBe(cursor);
    run.pause();
    expect(run.step()).toBe(true);
    expect(run.tick).toBe(1);
    expect(run.elapsedMs).toBe(0);
    run.phase = 'victory';
    expect(run.setSpeed(2)).toBe(false);
    expect(run.step()).toBe(false);
  });
});
