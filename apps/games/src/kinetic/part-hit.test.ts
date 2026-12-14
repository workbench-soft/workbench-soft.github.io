import { describe, expect, it } from 'vitest';
import type { Part } from '../shared/machine.ts';
import { pickPartAt } from './part-hit.ts';

const ball = (id: string, x: number): Part => ({ id, kind: 'ball', x, y: 100, a: 0 });

describe('Finger acquisition of planar parts', () => {
  it('expands the touch target without changing mouse tolerance', () => {
    const part = ball('small', 100);
    expect(pickPartAt([part], 150, 100, 0.5)).toBeUndefined();
    expect(pickPartAt([part], 150, 100, 0.5, true)).toBe(part);
    expect(pickPartAt([part], 190, 100, 0.5, true)).toBeUndefined();
  });

  it('prefers actual geometry over an overlapping expanded target', () => {
    const first = ball('body', 100);
    const later = ball('other', 145);
    expect(pickPartAt([first, later], 110, 100, 0.5, true)).toBe(first);
  });

  it('chooses the nearest body and respects rotated shapes', () => {
    const first = ball('near', 100);
    const later = ball('far', 180);
    expect(pickPartAt([first, later], 130, 100, 0.5, true)).toBe(first);
    const beam: Part = { id: 'beam', kind: 'beam', x: 100, y: 100, a: Math.PI / 2 };
    expect(pickPartAt([beam], 125, 160, 1, true)).toBe(beam);
    expect(pickPartAt([beam], 150, 160, 1, true)).toBeUndefined();
  });
});
