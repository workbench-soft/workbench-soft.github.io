import { describe, expect, it } from 'vitest';
import type { Level } from '../shared/machine-level-types.ts';
import { terrainSummary } from './terrain-summary.ts';

const plain: Level = { title: 'Plain', description: 'No walls.', budget: 0, parts: [], goals: [] };
const walled: Level = {
  ...plain,
  goals: [{ id: 'challenge-ball', kind: 'hole', x: 500, y: 400 }],
  tunnels: [
    {
      id: 'pipe',
      path: [
        { x: 100, y: 300 },
        { x: 400, y: 300 },
      ],
      inner: { w: 60, h: 60 },
      wall: 12,
      niches: [{ at: 0.5, side: 'right', depth: 40, accepts: ['bumper'] }],
    },
  ],
  zones: [{ id: 'spikes', kind: 'hazard', x: 600, y: 420, size: { w: 60, h: 20 } }],
  mustUseAll: true,
};

describe('W17 CH03 terrain summary for screen readers', () => {
  it('stays empty without terrain', () => {
    expect(terrainSummary(plain, -1, 'en')).toEqual([]);
  });

  it('names walls, niches, rules, hazards and the sink in the person language', () => {
    expect(terrainSummary(walled, -1, 'en')).toEqual([
      'Walls and tunnels block parts and the ball. Build in open space.',
      'Niches: 1. They take Bouncer.',
      'Use every part in the tray.',
      'Keep the ball off the striped hazard zones.',
      'Get the ball to rest inside the sink.',
    ]);
    expect(terrainSummary(walled, -1, 'ru')[4]).toBe('Шар должен остановиться в лунке.');
  });
});
