import { expect, it, vi } from 'vitest';
import type { Part } from '../shared/machine.ts';
import { part } from '../shared/machine-puzzle-builder.ts';
import { livePulses, notePulses, paintPulses } from './motion-pulse.ts';

it.each(['reduced motion', 'run', 'phase change'] as const)('cancels an in-flight ring on %s', (reason) => {
  const s = {
    level: 1,
    phase: 'edit',
    running: false,
    scale: 1,
    current: new Map<string, Part>(),
    design: { links: [] },
  };
  notePulses(s, 0, false);
  s.current.set('first', part('first', 'crate', 40, 50, 0));
  notePulses(s, 10, false);
  expect(livePulses(s)).toBe(1);

  s.running = reason === 'run';
  s.phase = reason === 'phase change' ? 'view' : 'edit';
  s.current.set('suppressed', part('suppressed', 'ball', 70, 50, 0));
  notePulses(s, 11, reason === 'reduced motion');
  expect(livePulses(s)).toBe(0);
  const save = vi.fn<() => void>();
  const g = { save } as unknown as CanvasRenderingContext2D;
  expect(paintPulses(g, s, 12)).toBe(false);
  expect(save).not.toHaveBeenCalled();

  s.running = false;
  s.phase = 'edit';
  notePulses(s, 13, false);
  expect(livePulses(s)).toBe(0);
  s.current.set('next', part('next', 'ball', 90, 50, 0));
  notePulses(s, 14, false);
  expect(livePulses(s)).toBe(1);
});
