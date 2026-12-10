import { beforeAll, describe, expect, it } from 'vitest';
import type { Level } from '../machine-level-types.ts';
import { bindLevelTerrain } from '../machine-terrain-physics.ts';
import { bodies, type Body, type Part } from '../machine.ts';
import { loadRapier } from './rapier-load.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

function run(parts: Part[], ticks: number, level?: Level): Body[] {
  const live = bodies({ space: 'spatial', parts, links: [] });
  if (level) bindLevelTerrain(live, level);
  for (let i = 0; i < ticks; i++) stepSpatial(live);
  return live;
}
const ball = (z = 0): Part => ({ id: 'b', kind: 'ball', x: 400, y: 300, z, a: 0 });
const floor = (d?: number) =>
  ({
    goals: [],
    terrain: [
      { id: 'floor', shape: 'box', x: 400, y: 500, size: { w: 600, h: 40, ...(d && { d }) }, material: 'stone' },
    ],
  }) as unknown as Level;

describe('spatial fields and terrain walls (S3D03)', () => {
  it('lets a fan blow a ball along its axis', () => {
    const still = run([ball()], 30).find((p) => p.id === 'b')!;
    const fan: Part = { id: 'f', kind: 'fan', x: 340, y: 300, a: 0 };
    const blown = run([fan, ball()], 30).find((p) => p.id === 'b')!;
    expect(blown.x - still.x).toBeGreaterThan(2);
  });

  it('stops a ball on a terrain wall that spans the world depth', () => {
    const [stopped] = run([ball(300)], 180, floor());
    expect(stopped!.y).toBeLessThan(480);
    expect(stopped!.y).toBeGreaterThan(440);
  });

  it('lets a ball pass beside a wall with a set depth', () => {
    const [passed] = run([ball(300)], 180, floor(100));
    expect(passed!.y).toBeGreaterThan(520);
  });
});
