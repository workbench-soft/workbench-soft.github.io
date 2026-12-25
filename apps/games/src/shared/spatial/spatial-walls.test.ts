import { beforeAll, describe, expect, it } from 'vitest';
import { fireMark, fireMarks } from '../machine-fire-state.ts';
import type { Level } from '../machine-level-types.ts';
import { bindLevelTerrain } from '../machine-terrain-physics.ts';
import type { TerrainPiece } from '../machine-terrain-types.ts';
import { bodies, type Part } from '../machine.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { at } from './spatial-parity.ts';
import { stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

function walled(parts: Part[], wall: TerrainPiece, ticks: number) {
  const live = bodies({ space: 'spatial', parts, links: [] });
  const level: Level = { title: '', description: '', budget: 0, parts, goals: [], terrain: [wall], space: 'spatial' };
  bindLevelTerrain(live, level);
  for (let tick = 0; tick < ticks; tick++) stepSpatial(live);
  return live;
}

describe('blasts on mission walls in depth', () => {
  it('opens a hole in a brick wall that runs into the depth', () => {
    const wall = {
      id: 'w',
      shape: 'box',
      material: 'brick',
      x: 400,
      y: 400,
      z: 0,
      size: { w: 24, h: 90, d: 480 },
    } as const;
    const parts = [at('n', 'nitro', 365, 200, 0, { z: 100 }), at('stand', 'beam', 365, 440, 0, { z: 100 })];
    const live = walled(parts, wall, 120);
    const holes = fireMarks(live).filter(([id]) => id.startsWith('w#'));
    expect(holes.map(([id]) => id)).toEqual(['w#6', 'w#7']);
  });

  it('drops a marble that slept on a wooden floor when a blast takes the floor away', () => {
    const floor = {
      id: 'w',
      shape: 'box',
      material: 'wood',
      x: 400,
      y: 450,
      z: 0,
      size: { w: 800, h: 20, d: 60 },
    } as const;
    const fuse = [at('c', 'candle', 200, 400), at('f', 'fuse', 275, 378), at('d', 'dynamite', 350, 366)];
    const live = walled([...fuse, at('m', 'marble', 700, 428)], floor, 400);
    expect(fireMark(live, 'w#0')).toBe('broken');
    expect(live.find(({ id }) => id === 'm')!.y).toBeGreaterThan(600);
  });
});
