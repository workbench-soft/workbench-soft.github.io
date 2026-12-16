import { beforeAll, describe, expect, it } from 'vitest';
import { bodies, type Body, type Part } from '../machine.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier } from './rapier-load.ts';
import { spatialDesignIssue } from './spatial-catalog.ts';
import { positionHash, restoreSpatialSnapshot, takeSpatialSnapshot } from './spatial-snapshot.ts';
import { spatialSimulation, stepSpatial } from './spatial-world.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

const shelf: Part = { id: 'shelf', kind: 'oneWayShelf', x: 400, y: 400, z: 60, a: 0 };
const ball: Part = { id: 'ball', kind: 'ball', x: 400, y: 325, z: 60, a: 0 };
const fixture = (platform = shelf, cargo = ball) => ({
  space: 'spatial' as const,
  parts: [platform, cargo],
  links: [],
});

function advance(live: Body[], ticks: number) {
  for (let i = 0; i < ticks; i++) stepSpatial(live);
  return live[1];
}

describe('spatial one-way shelf', () => {
  it('supports falling cargo on the marked face', () => {
    const design = fixture();
    expect(spatialDesignIssue(design)).toBeUndefined();
    const live = bodies(design);
    const resting = advance(live, 90);
    expect(resting.y).toBeGreaterThan(365);
    expect(resting.y).toBeLessThan(392);
    expect(resting.vy).toBeCloseTo(0, 1);
  });

  it('lets fast upward cargo pass through the reverse face and catches it on return', () => {
    const live = bodies(fixture(shelf, { ...ball, y: 445 }));
    live[1].vy = -550;
    expect(advance(live, 18).y).toBeLessThan(360);
    expect(advance(live, 140).y).toBeLessThan(392);
  });

  it('keeps the marked face when turned in depth', () => {
    const rotated: Part = { ...shelf, q: [Math.SQRT1_2, 0, 0, Math.SQRT1_2] };
    const run = (z: number, vz: number) => {
      const live = bodies(fixture(rotated, { ...ball, y: 400, z }));
      const simulation = spatialSimulation(live);
      simulation.world.gravity = { x: 0, y: 0, z: 0 };
      const body = simulation.entries.find(({ model }) => model.id === ball.id)!.body;
      body.setLinvel({ x: 0, y: 0, z: vz }, true);
      return { position: advance(live, 36), speed: body.linvel().z };
    };
    const blocked = run(20, 3);
    expect(blocked.position.z).toBeLessThan(55);
    expect(blocked.speed).toBeLessThan(0);
    const passed = run(100, -3);
    expect(passed.position.z).toBeLessThan(35);
    expect(passed.speed).toBeLessThan(-2);
  });

  it('reinstalls the shelf rule on snapshot restore', () => {
    const design = fixture(shelf, { ...ball, y: 445 });
    const live = bodies(design);
    live[1].vy = -550;
    advance(live, 4);
    const saved = takeSpatialSnapshot(live);
    const restored = bodies(design);
    restoreSpatialSnapshot(restored, saved.slice());
    expect(advance(restored, 20).y).toBeLessThan(360);
    advance(live, 20);
    expect(positionHash(restored)).toBe(positionHash(live));
  });
});
