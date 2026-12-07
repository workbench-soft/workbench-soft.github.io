import { describe, expect, it } from 'vitest';
import { PARTS } from './machine.ts';
import { arrangedParts, arrangementBounds, arrangementCentre } from './machine-arrange-geometry.ts';
import { arrangementParts } from './machine-arrange-fixture.ts';

describe('Selection arrangement geometry', () => {
  it('aligns actual round and rotated rectangular edges, preserving the other axis', () => {
    const parts = arrangementParts();
    expect(arrangementBounds(parts[0]).left).toBe(parts[0].x - PARTS.ball.w / 2);
    expect(arrangementBounds(parts[1]).right - arrangementBounds(parts[1]).left).toBeCloseTo(PARTS.ramp.h);
    for (const axis of ['x', 'y'] as const) {
      for (const anchor of ['start', 'center', 'end'] as const) {
        const moved = arrangedParts(parts, { t: 'align', axis, anchor });
        expect(arrangedParts(moved, { t: 'align', axis, anchor })).toEqual(moved);
        const key = axis === 'x' ? (anchor === 'start' ? 'left' : 'right') : anchor === 'start' ? 'top' : 'bottom';
        const values = moved.map((part) => (anchor === 'center' ? part[axis] : arrangementBounds(part)[key]));
        values.forEach((value) => expect(value).toBeCloseTo(values[0], 10));
        moved.forEach((part, i) =>
          expect([part[axis === 'x' ? 'y' : 'x'], part.a]).toEqual([parts[i][axis === 'x' ? 'y' : 'x'], parts[i].a]),
        );
      }
    }
  });
  it('spaces centres evenly, keeps endpoints and resolves ties by ID independently of selection order', () => {
    const parts = arrangementParts();
    parts[1].x = parts[0].x;
    const moved = arrangedParts(parts, { t: 'distribute', axis: 'x' });
    expect(moved.map((part) => part.x)).toEqual([100, 265, 430]);
    expect(arrangedParts(moved, { t: 'distribute', axis: 'x' })).toEqual(moved);
    expect(arrangedParts(parts.toReversed(), { t: 'distribute', axis: 'x' }).toReversed()).toEqual(moved);
    const vertical = arrangedParts(parts, { t: 'distribute', axis: 'y' });
    expect(vertical.map((part) => part.y)).toEqual([50, 150, 250]);
  });
  it('rotates rigidly around a stable mean centre and normalizes orientations', () => {
    const parts = arrangementParts(),
      centre = arrangementCentre(parts);
    const moved = arrangedParts(parts, { t: 'rotate', angle: Math.PI / 2 });
    expect(arrangementCentre(moved).x).toBeCloseTo(centre.x, 12);
    expect(arrangementCentre(moved).y).toBeCloseTo(centre.y, 12);
    for (let i = 0; i < parts.length; i++) {
      expect(moved[i].x).toBeCloseTo(centre.x - (parts[i].y - centre.y), 10);
      expect(moved[i].y).toBeCloseTo(centre.y + (parts[i].x - centre.x), 10);
      expect(Math.abs(moved[i].a)).toBeLessThanOrEqual(Math.PI);
      for (let j = i + 1; j < parts.length; j++)
        expect(Math.hypot(moved[i].x - moved[j].x, moved[i].y - moved[j].y)).toBeCloseTo(
          Math.hypot(parts[i].x - parts[j].x, parts[i].y - parts[j].y),
          10,
        );
    }
    expect(arrangedParts(parts, { t: 'rotate', angle: Math.PI * 2 })).toEqual(parts);
  });
});
