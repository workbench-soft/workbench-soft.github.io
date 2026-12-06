import { describe, expect, it } from 'vitest';
import { bodies, PARTS, type Kind } from './machine.ts';
import { step } from './machine-physics.ts';
import { part } from './machine-puzzle-builder.ts';

const cases: [Kind, number, number][] = [
  ['offsetLever', -60, 1.25],
  ['reverseOffsetLever', 60, 1.25],
  ['limitedHinge', -60, 0.45],
];

describe('W03 offset lever physics', () => {
  it.each(cases)('%s keeps the axle fixed and swings under gravity within its limit', (kind, offset, limit) => {
    const initial = part('lever', kind, 400, 300, 0.2);
    const design = { parts: [initial], links: [] };
    const live = bodies(design);
    const x = initial.x + offset * Math.cos(initial.a);
    const y = initial.y + offset * Math.sin(initial.a);
    for (let i = 0; i < 300; i++) {
      step(live, []);
      const p = live[0];
      expect(Math.abs(p.a - initial.a)).toBeLessThan(limit + 0.1);
      expect(Math.hypot(p.x + offset * Math.cos(p.a) - x, p.y + offset * Math.sin(p.a) - y)).toBeLessThan(1);
    }
    expect((live[0].a - initial.a) * -Math.sign(offset)).toBeGreaterThan(limit - 0.1);
    expect(PARTS[kind].pivotOffset).toBe(offset);
    const reset = bodies(design);
    for (let i = 0; i < 300; i++) step(reset, []);
    expect(reset).toEqual(live);
  });

  it('preserves the original central axle behavior', () => {
    const design = { parts: [part('lever', 'lever', 400, 300)], links: [] };
    const live = bodies(design);
    for (let i = 0; i < 300; i++) step(live, []);
    expect(live[0].x).toBeCloseTo(400);
    expect(live[0].y).toBeCloseTo(300);
    expect(live[0].a).toBeCloseTo(0);
  });
});
