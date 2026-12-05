import { describe, expect, it } from 'vitest';
import type { Part } from '../shared/machine.ts';
import { parsePose, poseSnapshot } from './precise-model.ts';

const part: Part = { id: 'a', kind: 'ball', x: 1, y: 2, a: Math.PI / 2 };

describe('Precise pose model', () => {
  it('formats positions and angles and distinguishes remote changes', () => {
    expect(poseSnapshot(part).values).toEqual(['1', '2', '90']);
    expect(poseSnapshot().values).toEqual(['', '', '']);
    expect(poseSnapshot({ ...part, x: 1.0001 }).key).not.toBe(poseSnapshot(part).key);
    expect(poseSnapshot({ ...part, id: 'b' }).key).not.toBe(poseSnapshot(part).key);
  });

  it('accepts finite decimal coordinates and rejects empty or invalid values', () => {
    expect(parsePose(part, ['4.25', '-2.5', '180'])).toEqual({ ...part, x: 4.25, y: -2.5, a: Math.PI });
    expect(parsePose(part, ['', '2', '90'])).toBeUndefined();
    expect(parsePose(part, ['Infinity', '2', '90'])).toBeUndefined();
    expect(parsePose(part, ['9000', '2', '90'])).toBeUndefined();
    expect(parsePose(part, ['1', '2', 'NaN'])).toBeUndefined();
  });
  it('preserves untouched subpixel coordinates and radians despite rounded display values', () => {
    const exact = { ...part, x: 1.0000001, y: 2.0000002, a: 0.3 };
    const values = poseSnapshot(exact).values;
    expect(parsePose(exact, ['220', '220', values[2]], [true, true, false])).toEqual({ ...exact, x: 220, y: 220 });
    expect(parsePose(exact, [values[0], values[1], '90'], [false, false, true])).toEqual({ ...exact, a: Math.PI / 2 });
    expect(parsePose(exact, values, [false, false, false])).toEqual(exact);
    expect(parsePose(exact, values, [false, false, true])?.a).not.toBe(exact.a);
  });
});
