import { describe, expect, it, vi } from 'vitest';
import type { Link, Part } from '../shared/machine.ts';
import { part } from '../shared/machine-puzzle-builder.ts';
import {
  BULK_CHANGE,
  MAX_PULSES,
  PULSE_MS,
  livePulses,
  notePulses,
  paintPulses,
  type PulseView,
} from './motion-pulse.ts';
import { paintAcceleratedLabel } from './accelerated-labels.ts';

function view(parts: Part[] = [], links: Link[] = []): PulseView & { current: Map<string, Part> } {
  return {
    level: 1,
    phase: 'edit',
    running: false,
    scale: 1,
    current: new Map(parts.map((p) => [p.id, p])),
    design: { links },
  };
}

const context = () =>
  ({
    save: vi.fn<() => void>(),
    restore: vi.fn<() => void>(),
    beginPath: vi.fn<() => void>(),
    arc: vi.fn<() => void>(),
    stroke: vi.fn<() => void>(),
    translate: vi.fn<() => void>(),
    rotate: vi.fn<() => void>(),
    fillText: vi.fn<(text: string, x: number, y: number) => void>(),
    strokeText: vi.fn<() => void>(),
  }) as unknown as CanvasRenderingContext2D & Record<string, ReturnType<typeof vi.fn>>;

describe('Placement and connection pulses', () => {
  it('pulses a newly placed part once, then stops asking for frames after 180 ms', () => {
    const s = view([part('a', 'ball', 10, 10, 0)]);
    notePulses(s, 0, false);
    expect(livePulses(s)).toBe(0);
    s.current.set('b', part('b', 'crate', 50, 50, 0));
    notePulses(s, 10, false);
    expect(livePulses(s)).toBe(1);
    const g = context();
    expect(paintPulses(g, s, 100)).toBe(true);
    expect(g.arc).toHaveBeenCalledTimes(1);
    expect(paintPulses(g, s, 10 + PULSE_MS)).toBe(false);
    notePulses(s, 10 + PULSE_MS, false);
    expect(livePulses(s)).toBe(0);
  });

  it('pulses the target of a new connection', () => {
    const s = view([part('a', 'ball', 10, 10, 0), part('b', 'wheel', 90, 10, 0)]);
    notePulses(s, 0, false);
    s.design = { links: [{ id: 'l', from: 'a', to: 'b', length: 80 } as Link] };
    notePulses(s, 5, false);
    expect(livePulses(s)).toBe(1);
  });

  it('stays still for reduced motion, runs, level loads and bulk changes, and caps live pulses', () => {
    const s = view();
    notePulses(s, 0, false);
    s.current.set('a', part('a', 'ball', 0, 0, 0));
    notePulses(s, 1, true);
    s.running = true;
    s.current.set('b', part('b', 'ball', 0, 0, 0));
    notePulses(s, 2, false);
    s.running = false;
    for (let i = 0; i <= BULK_CHANGE; i++) s.current.set(`bulk${i}`, part(`bulk${i}`, 'ball', 0, 0, 0));
    notePulses(s, 3, false);
    expect(livePulses(s)).toBe(0);
    for (let round = 0; round < 3; round++) {
      for (let i = 0; i < BULK_CHANGE; i++) s.current.set(`r${round}-${i}`, part(`r${round}-${i}`, 'ball', 0, 0, 0));
      notePulses(s, 4 + round, false);
    }
    expect(livePulses(s)).toBe(MAX_PULSES);
    s.level = 2;
    s.current.set('next', part('next', 'ball', 0, 0, 0));
    notePulses(s, 200, false);
    expect(livePulses(s)).toBe(0);
  });

  it('keeps circuit marks in the accelerated view and skips parts without one', () => {
    const g = context();
    paintAcceleratedLabel(g, part('g', 'andGate', 0, 0, 0));
    expect(g.fillText).toHaveBeenCalledWith('AND', 0, 0);
    paintAcceleratedLabel(g, part('b', 'ball', 0, 0, 0));
    expect(g.fillText).toHaveBeenCalledTimes(1);
  });
});
