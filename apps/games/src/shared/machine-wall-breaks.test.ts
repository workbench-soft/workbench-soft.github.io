import { describe, expect, it } from 'vitest';
import { bodies, type Part } from './machine.ts';
import { fireMarks } from './machine-fire-state.ts';
import type { Level } from './machine-level-types.ts';
import { step } from './machine-physics.ts';
import { blocksNear, standingWall } from './machine-terrain-blocks.ts';
import { bindLevelTerrain } from './machine-terrain-physics.ts';
import type { TerrainMaterial, TerrainPiece } from './machine-terrain-types.ts';

const at = (id: string, kind: Part['kind'], x: number, y: number): Part => ({ id, kind, x, y, a: 0 });
const wall = (material: TerrainMaterial, more: Partial<TerrainPiece> = {}): TerrainPiece =>
  ({ id: 'w', shape: 'box', material, x: 400, y: 200, size: { w: 24, h: 480 }, ...more }) as TerrainPiece;
const floor: TerrainPiece = { id: 'floor', shape: 'box', material: 'stone', x: 400, y: 450, size: { w: 800, h: 20 } };

// Nitro drops beside the wall while a ball rolls toward it.
function blastAt(piece: TerrainPiece) {
  const parts = [at('charge', 'nitro', 362, 200), at('ball', 'steel', 60, 420)];
  const level: Level = { title: 'Wall', description: 'A wall.', budget: 0, parts, goals: [], terrain: [piece, floor] };
  const live = bodies({ parts, links: [] });
  bindLevelTerrain(live, level);
  const ball = live.find(({ id }) => id === 'ball')!;
  ball.vx = 160;
  for (let tick = 0; tick < 300; tick++) step(live, []);
  const broken = fireMarks(live).flatMap(([id, mark]) => (mark === 'broken' && id !== 'charge' ? [id] : []));
  return { ball, broken };
}

describe('blasts on mission walls', () => {
  it('opens a hole in brick near the charge and leaves the rest standing', () => {
    const { broken, ball } = blastAt(wall('brick'));
    expect(broken).toEqual(['w#8', 'w#9']);
    expect(ball.x).toBeGreaterThan(430);
    const left = standingWall(wall('brick'), (id) => broken.includes(id));
    expect(left.map(({ y, size }) => [y, size.h])).toEqual([[152, 384]]);
  });

  it('takes down a wooden wall whole, and leaves stone, dirt, doors and ramps', () => {
    expect(blastAt(wall('wood')).broken).toEqual(['w#0']);
    const door = { door: { signalFrom: 'none' } };
    for (const whole of [wall('stone'), wall('dirt'), wall('wood', door), wall('brick', { shape: 'ramp' })])
      expect(blastAt(whole).broken).toEqual([]);
    expect(blastAt(wall('stone')).ball.x).toBeLessThan(400);
  });

  it('measures a turned wall along its own axes', () => {
    const flat = wall('brick', { a: Math.PI / 2 });
    expect(blocksNear(flat, [400 + 216, 200, 0], 20).map(({ id }) => id)).toEqual(['w#0']);
    expect(blocksNear(flat, [400 - 216, 200, 500], 20).map(({ id }) => id)).toEqual(['w#9']);
  });
});
