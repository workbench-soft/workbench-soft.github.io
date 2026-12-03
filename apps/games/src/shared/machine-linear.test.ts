import { describe, expect, it } from 'vitest';
import { bodies, PARTS, type Kind } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { step } from './machine-physics.ts';

const cases: [Kind, number][] = [
  ['slideCarriage', Math.PI / 2],
  ['linearPusher', 0.35],
  ['liftingCarriage', -Math.PI / 2],
];

describe('W03 prismatic mechanisms', () => {
  it.each(cases)('%s stays on its rotated axis, stops at its limit and resets deterministically', (kind, angle) => {
    const initial = part('carriage', kind, 400, 300, angle);
    const design = { parts: [initial], links: [] };
    const travel = PARTS[kind].slide!.travel;
    const live = bodies(design);
    for (let i = 0; i < 360; i++) {
      step(live, []);
      const p = live[0];
      const dx = p.x - initial.x;
      const dy = p.y - initial.y;
      const along = dx * Math.cos(angle) + dy * Math.sin(angle);
      expect(Math.abs(-dx * Math.sin(angle) + dy * Math.cos(angle))).toBeLessThan(1);
      expect(along).toBeGreaterThan(-1);
      expect(along).toBeLessThan(travel + 1);
      expect(p.a).toBeCloseTo(angle, 2);
    }
    expect(Math.hypot(live[0].x - initial.x, live[0].y - initial.y)).toBeCloseTo(travel, 0);
    const reset = bodies(design);
    for (let i = 0; i < 360; i++) step(reset, []);
    expect(reset).toEqual(live);
  });

  it('does not turn a horizontal free carriage into a powered actuator', () => {
    const design = { parts: [part('free', 'slideCarriage', 400, 300)], links: [] };
    const live = bodies(design);
    for (let i = 0; i < 180; i++) step(live, []);
    expect(live[0].x).toBeCloseTo(400);
    expect(live[0].y).toBeCloseTo(300);
  });
});
