import { describe, expect, it } from 'vitest';
import { bodies } from './machine.ts';
import { step } from './machine-physics.ts';
import { bindLevelTerrain } from './machine-terrain-physics.ts';
import type { Level } from './machine-level-types.ts';

// A sloped run that bends down into a shaft: the inner wall of the bend must
// stop short of the passage, so the ball drops out of the shaft.
const level: Level = {
  title: 'Bend',
  description: 'A ball rolls through a bend into a shaft.',
  budget: 0,
  parts: [{ id: 'challenge-ball', kind: 'ball', x: 80, y: 106, a: 0 }],
  goals: [],
  tunnels: [
    {
      id: 'pipe',
      path: [
        { x: 40, y: 90 },
        { x: 380, y: 180 },
        { x: 380, y: 300 },
      ],
      inner: { w: 60, h: 64 },
      wall: 14,
    },
  ],
};

describe('W17 tunnel bends', () => {
  it('keeps an inward bend open so the ball falls out of the shaft', () => {
    const live = bodies({ parts: level.parts.map((part) => ({ ...part })), links: [] });
    bindLevelTerrain(live, level);
    for (let tick = 0; tick < 300; tick++) step(live, []);
    expect(live[0].y).toBeGreaterThan(400);
    expect(Math.abs(live[0].x - 380)).toBeLessThan(40);
  });
});
