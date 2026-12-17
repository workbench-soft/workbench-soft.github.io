import { describe, expect, it } from 'vitest';
import type { Part } from '../shared/machine.ts';
import { planarBlocker } from '../shared/machine-planar-placement.ts';
import { groupState } from './group-test-support.ts';
import { movePartDrag, finishPartDrag } from './part-drag.ts';
import { beginGroupDrag, moveGroupDrag } from './group-drag.ts';
import { selectOnly } from './selection-state.ts';

function ball(id: string, x: number, y: number): Part {
  return { id, kind: 'ball', x, y, a: 0 };
}

describe('Construction collision admission', () => {
  it('allows surface contact, rejects penetration and respects rotated geometry', () => {
    const fixed = ball('fixed', 0, 0);
    expect(planarBlocker([ball('moving', 44, 0)], [fixed])).toBeUndefined();
    expect(planarBlocker([ball('moving', 40, 0)], [fixed])).toBe(fixed);
    const beam: Part = { id: 'beam', kind: 'beam', x: 0, y: 0, a: Math.PI / 2 };
    expect(planarBlocker([ball('moving', 45, 0)], [beam])).toBeUndefined();
    expect(planarBlocker([ball('moving', 15, 0)], [beam])).toBe(beam);
  });

  it('allows the authored nail pivot inside a plank in either placement order', () => {
    const plank: Part = { id: 'plank', kind: 'plank', x: 400, y: 250, a: 0 };
    const nail: Part = { id: 'nail', kind: 'nail', x: 340, y: 250, a: 0 };
    expect(planarBlocker([nail], [plank])).toBeUndefined();
    expect(planarBlocker([plank], [nail])).toBeUndefined();
    expect(planarBlocker([ball('moving', 400, 250)], [plank, nail])).toBe(plank);
  });

  it('leaves a dragged part at its previous valid pose and permits movement away', () => {
    const s = groupState();
    const base = ball('a', 0, 0);
    const obstacle = ball('b', 100, 0);
    s.design = { parts: [base, obstacle], links: [] };
    s.current.clear();
    for (const part of s.design.parts) s.current.set(part.id, { ...part });
    selectOnly(s, 'a');
    s.drag = { id: base.id, x: 0, y: 0, startX: 0, startY: 0, base };
    movePartDrag(s, { x: 56, y: 0 });
    expect(s.current.get('a')?.x).toBe(56);
    movePartDrag(s, { x: 80, y: 0 });
    expect(s.current.get('a')?.x).toBe(56);
    movePartDrag(s, { x: 30, y: 0 });
    finishPartDrag(s, true, 'cancelled');
    expect(s.send).toHaveBeenCalledExactlyOnceWith({ t: 'edit', base, part: { ...base, x: 30 } });
  });

  it('does not move any group member when one would hit a stationary part', () => {
    const s = groupState();
    const [a, b, c] = [ball('a', 0, 0), ball('b', 50, 0), ball('c', 150, 0)];
    s.design = { parts: [a, b, c], links: [] };
    s.current.clear();
    for (const part of s.design.parts) s.current.set(part.id, { ...part });
    expect(beginGroupDrag(s, 'a', { x: 0, y: 0 })).toBe(true);
    moveGroupDrag(s, { x: 50, y: 0 });
    expect(s.current.get('b')?.x).toBe(100);
    moveGroupDrag(s, { x: 80, y: 0 });
    expect(s.current.get('a')?.x).toBe(50);
    expect(s.current.get('b')?.x).toBe(100);
  });
});
