import { describe, expect, it } from 'vitest';
import { bodies } from './machine.ts';
import { step } from './machine-physics.ts';
import { bindLevelTerrain } from './machine-terrain-physics.ts';
import type { Level } from './machine-level-types.ts';
import type { TerrainMaterial } from './machine-terrain-types.ts';

// A ball rolls down a stone slope onto a flat floor of the given material.
function rollOn(material: TerrainMaterial) {
  const level: Level = {
    title: 'Floor',
    description: 'A ball rolls onto a floor.',
    budget: 0,
    parts: [{ id: 'challenge-ball', kind: 'ball', x: 60, y: 100, a: 0 }],
    goals: [],
    terrain: [
      { id: 'slope', shape: 'box', material: 'stone', x: 120, y: 200, a: 0.5, size: { w: 240, h: 16 } },
      { id: 'floor', shape: 'box', material, x: 600, y: 330, size: { w: 800, h: 20 } },
    ],
  };
  const live = bodies({ parts: level.parts.map((part) => ({ ...part })), links: [] });
  bindLevelTerrain(live, level);
  for (let tick = 0; tick < 400; tick++) step(live, []);
  return live[0].x;
}

describe('W17 wall materials', () => {
  it('stops a rolling ball sooner on dirt than on stone', () => {
    const stone = rollOn('stone');
    const dirt = rollOn('dirt');
    expect(dirt).toBeLessThan(stone - 100);
    expect(rollOn('brick')).toBeGreaterThan(dirt);
  });
});
