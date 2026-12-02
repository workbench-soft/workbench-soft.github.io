import { describe, expect, it } from 'vitest';
import { bodies, isPart, seed } from './machine.ts';
import { step } from './machine-physics.ts';

describe('Kinetic workshop', () => {
  it('validates part types and coordinates', () => {
    const p = seed().parts[0];
    expect(isPart(p)).toBe(true);
    expect(isPart({ ...p, kind: '__proto__' })).toBe(false);
    expect(isPart({ ...p, x: Infinity })).toBe(false);
  });

  it('moves dynamic bodies, rotates motors and preserves the blueprint', () => {
    const design = seed();
    const live = bodies(design);
    for (let i = 0; i < 30; i++) step(live, design.links);
    expect(live[0].y).not.toBe(design.parts[0].y);
    expect(live.find((p) => p.kind === 'paddle')?.a).not.toBe(0);
    expect(design.parts[0].y).toBe(105);
    expect(live.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.a))).toBe(true);
  });

  it('keeps a resting ball above a platform', () => {
    const live = bodies({
      parts: [
        { id: 'ball', kind: 'ball', x: 100, y: 20, a: 0 },
        { id: 'beam', kind: 'beam', x: 100, y: 150, a: 0 },
      ],
      links: [],
    });
    for (let i = 0; i < 180; i++) step(live, []);
    expect(live[0].y).toBeLessThan(145);
    expect(live[1].y).toBe(150);
  });
});
