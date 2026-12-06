import { afterEach, describe, expect, it, vi } from 'vitest';
import { RunFrames } from './machine-run-frames.ts';
import { bodies } from '../src/shared/machine.ts';
import { MachineSimulation } from './machine-simulation.ts';
import { benchmarkScene } from '../src/shared/machine-benchmark-scenes.ts';
import { runHooks, runId } from './machine-run-control-fixture.ts';
import { step } from '../src/shared/machine-physics.ts';
import { drainImpact } from '../src/shared/machine-impacts.ts';

afterEach(() => vi.useRealTimers());
describe('Run-control frame delivery', () => {
  it('publishes the last committed paused Step after pacing, without reading later uncommitted bodies', () => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
    const frames = new RunFrames(),
      live = bodies({ parts: [{ id: 'part', kind: 'ball', x: 0, y: 0, a: 0 }], links: [] });
    const outcome = { won: false, progress: [], signals: [] };
    const send = vi.fn<(value: unknown) => void>();
    const identity = { runId: runId(9), tick: 1, controlRev: 1, elapsedMs: 0 };
    frames.paused(live, outcome, identity, send);
    live[0].x = 2;
    frames.paused(live, outcome, { ...identity, tick: 2, controlRev: 2 }, send);
    live[0].x = 3;
    frames.paused(live, outcome, { ...identity, tick: 3, controlRev: 3 }, send);
    live[0].x = 999;
    expect(send).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(100);
    expect(send).toHaveBeenCalledTimes(2);
    expect(send).toHaveBeenLastCalledWith(
      expect.objectContaining({ tick: 3, controlRev: 3, live: [['part', 3, 0, 0]] }),
    );
    frames.paused(live, outcome, { ...identity, tick: 4 }, send);
    frames.paused(live, outcome, { ...identity, tick: 5 }, send);
    frames.clear();
    vi.advanceTimersByTime(100);
    expect(send).toHaveBeenCalledTimes(3);
  });
  it('keeps the 15Hz network cadence and byte pacing at 2× on the maximum mixed scene', () => {
    vi.useFakeTimers();
    const sim = new MachineSimulation(),
      design = benchmarkScene(240, true),
      bytes: number[] = [];
    sim.reset(design);
    sim.clock.speed = 2;
    sim.play(design, -1, {
      ...runHooks,
      broadcast: (value) => {
        if (value && typeof value === 'object' && 't' in value && value.t === 'frame')
          bytes.push(new TextEncoder().encode(JSON.stringify(value)).byteLength);
      },
    });
    vi.advanceTimersByTime(4000);
    sim.stop();
    expect(sim.clock.tick).toBeGreaterThanOrEqual(470);
    expect(bytes.length).toBeLessThanOrEqual(61);
    expect(bytes.length).toBeGreaterThan(20);
    expect(bytes.reduce((sum, n) => sum + n, 0) / 4).toBeLessThanOrEqual(64 * 1024);
  });
  it('captures the committed Step impact once without replaying its collision on Resume', () => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
    const live = bodies({
      parts: [
        { id: 'ball', kind: 'steel', x: 480, y: 100, a: 0 },
        { id: 'beam', kind: 'beam', x: 480, y: 300, a: 0 },
      ],
      links: [],
    });
    const frames = new RunFrames(),
      send = vi.fn<(value: unknown) => void>();
    const outcome = { won: false, progress: [], signals: [] };
    const identity = { runId: runId(9), tick: 0, controlRev: 1, elapsedMs: 0 };
    frames.send(live, outcome, identity, send);
    for (let i = 0; i < 90; i++) step(live, []);
    frames.paused(live, outcome, { ...identity, tick: 90 }, send);
    expect(drainImpact(live)).toBe(0);
    vi.advanceTimersByTime(100);
    expect((send.mock.calls.at(-1)![0] as { impact: number }).impact).toBeGreaterThan(0);
    frames.send(live, outcome, identity, send);
    expect(send).toHaveBeenLastCalledWith(expect.objectContaining({ impact: 0 }));
  });
});
