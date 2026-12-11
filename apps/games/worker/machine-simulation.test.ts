import { afterEach, describe, expect, it, vi } from 'vitest';
import { MachineSimulation } from './machine-simulation.ts';
import type { Blueprint } from '../src/shared/machine.ts';

const empty: Blueprint = { parts: [], links: [] };
const hooks = () => ({
  hasPeers: () => true,
  broadcast: vi.fn<(value: unknown) => void>(),
  changed: vi.fn<() => void>(),
  victory: vi.fn<() => void>(),
});

afterEach(() => vi.useRealTimers());

describe('Machine simulation time budget', () => {
  it('counts active time across pauses, but does not count paused time', () => {
    vi.useFakeTimers();
    const sim = new MachineSimulation();
    const events = hooks();
    sim.reset(empty);
    expect(sim.phase).toBe('edit');
    sim.play(empty, -1, events);
    expect(sim.phase).toBe('running');
    vi.advanceTimersByTime(70_000);
    sim.stop();
    expect(sim.phase).toBe('paused');
    vi.advanceTimersByTime(200_000);
    sim.play(empty, -1, events);
    vi.advanceTimersByTime(49_000);
    expect(sim.running).toBe(true);
    vi.advanceTimersByTime(1_100);
    expect(sim.running).toBe(false);
    expect(sim.phase).toBe('timeout');
    expect(events.broadcast).toHaveBeenCalledWith({
      t: 'notice',
      code: 'timeLimit',
      message: expect.stringContaining('Time limit reached'),
    });
    expect(events.changed).toHaveBeenCalledOnce();
    expect(events.victory).not.toHaveBeenCalled();

    sim.play(empty, -1, events);
    expect(sim.running).toBe(false);
    sim.reset(empty);
    expect(sim.phase).toBe('edit');
    sim.play(empty, -1, events);
    vi.advanceTimersByTime(1_000);
    expect(sim.running).toBe(true);
    sim.stop();
  });

  it('catches up at 2x despite delayed callbacks without doubling network frames', () => {
    vi.useFakeTimers();
    let now = 0;
    const wall = vi.spyOn(Date, 'now').mockImplementation(() => now);
    const sim = new MachineSimulation();
    const events = hooks();
    try {
      sim.reset(empty);
      sim.clock.speed = 2;
      sim.play(empty, -1, events);
      for (let i = 0; i < 30; i++) {
        now += 40;
        vi.advanceTimersByTime(34);
      }
      expect(sim.clock.elapsedMs).toBe(1200);
      expect(sim.clock.tick).toBe(144);
      expect(sim.clock.pendingSteps).toBe(0);
      expect(sim.phase).toBe('running');
      const frames = events.broadcast.mock.calls.filter(([value]) => (value as { t: string }).t === 'frame');
      expect(frames).toHaveLength(15);
    } finally {
      sim.stop();
      wall.mockRestore();
    }
  });

  it('stopping twice does not count paused time or extend the cap', () => {
    vi.useFakeTimers();
    const sim = new MachineSimulation();
    const events = hooks();
    sim.reset(empty);
    sim.play(empty, -1, events);
    vi.advanceTimersByTime(100_000);
    sim.stop();
    vi.advanceTimersByTime(200_000);
    sim.stop();
    sim.play(empty, -1, events);
    vi.advanceTimersByTime(19_000);
    expect(sim.running).toBe(true);
    vi.advanceTimersByTime(1_100);
    expect(sim.running).toBe(false);
  });
});
