import { describe, expect, it } from 'vitest';
import { applyArrangement, planArrangement } from './machine-arrange-apply.ts';
import { ARRANGE_PARTS } from './machine-arrange-command.ts';
import { PARTS, type Blueprint, type Part } from './machine.ts';

const crate = (id: string, x: number, y: number): Part => ({ id, kind: 'crate', x, y, a: 0 });
const design = (...parts: Part[]): Blueprint => ({ parts, links: [] });
const align = (bases: Part[], axis: 'x' | 'y') => ({
  t: ARRANGE_PARTS,
  bases,
  operation: { t: 'align' as const, axis, anchor: 'center' as const },
});

describe('edits that would push solid parts into each other', () => {
  it('refuses to align a selection onto itself and names the part in the way', () => {
    const board = design(crate('a', 300, 300), crate('b', 500, 300));
    const plan = planArrangement(board, -1, align(board.parts, 'x'));
    expect(plan.design).toBeUndefined();
    expect(plan.blocker?.id).toBe('b');
    expect(applyArrangement(board, -1, align(board.parts, 'x'))).toBe(false);
    expect(board.parts.map((part) => part.x)).toEqual([300, 500]);
  });
  it('still aligns parts that end up side by side', () => {
    const board = design(crate('a', 300, 300), crate('b', 500, 340));
    expect(applyArrangement(board, -1, align(board.parts, 'y'))).toBe(true);
  });
  it('lets a selection that already overlapped move together', () => {
    const board = design(crate('a', 300, 300), crate('b', 304, 340), crate('c', 600, 300));
    board.parts[1].y = 304;
    expect(applyArrangement(board, -1, align(board.parts.slice(0, 2), 'y'))).toBe(true);
  });
  it('rotates touching parts together without calling their contact an overlap', () => {
    const board = design(crate('a', 300, 300), crate('b', 300 + PARTS.crate.w, 300));
    for (const angle of [0.3, 0.7, 1.1, 2.9]) {
      const edit = { t: ARRANGE_PARTS, bases: board.parts, operation: { t: 'rotate' as const, angle } };
      expect(planArrangement(board, -1, edit).reason).toBeUndefined();
    }
  });
});
