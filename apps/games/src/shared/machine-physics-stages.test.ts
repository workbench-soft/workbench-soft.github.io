import { describe, expect, it } from 'vitest';
import { DistanceJoint, World } from 'planck';
import { bodies, STEP, WORLD, type Blueprint } from './machine.ts';
import { createEntries, PPM } from './machine-physics-bodies.ts';
import { connectSprings } from './machine-spring-physics.ts';
import { tickPhysics } from './machine-physics-stages.ts';
import { physicsEventTrace } from './machine-physics-events.ts';

const design: Blueprint = {
  parts: [
    { id: 'ball', kind: 'ball', x: 100, y: 100, a: 0 },
    { id: 'beam', kind: 'beam', x: 200, y: 200, a: 0 },
    { id: 'wall', kind: 'wall', x: 400, y: 400, a: 0 },
  ],
  links: [],
};

describe('W02 physics stage contract', () => {
  it('connects springs without accepting typed, self, missing or static-only links', () => {
    const world = new World();
    const entries = createEntries(world, bodies(design));
    connectSprings(world, entries, [
      { id: 'valid', from: 'ball', to: 'beam', length: 8 },
      { id: 'wire', from: 'ball', to: 'wall', length: 80, type: 'wire' },
      { id: 'self', from: 'ball', to: 'ball', length: 50 },
      { id: 'missing', from: 'ball', to: 'missing', length: 50 },
      { id: 'static', from: 'beam', to: 'wall', length: 50 },
    ]);
    expect(world.getJointCount()).toBe(1);
    const joint = world.getJointList();
    expect(joint).toBeInstanceOf(DistanceJoint);
    expect((joint as DistanceJoint).getLength()).toBeCloseTo(12 / PPM);
  });

  it('opens the event tick before capability updates and publishes poses after integration', () => {
    const world = new World();
    const live = bodies(design);
    const entries = createEntries(world, live);
    const observed: number[] = [];
    const updateFields = () => {
      observed.push(physicsEventTrace(live).tick);
      entries[0].body.setLinearVelocity({ x: 1, y: 0 });
    };
    tickPhysics(live, { world, entries, updateFields });
    expect(observed).toEqual([1]);
    expect(live[0].x).toBeGreaterThan(100);
    expect(live[0].x).toBeLessThanOrEqual(100 + PPM * STEP);
    expect(live[1].x).toBe(200);
    tickPhysics(live, { world, entries, updateFields });
    expect(observed).toEqual([1, 2]);
  });

  it('clamps escaped bodies and publishes their reset linear velocity', () => {
    const world = new World();
    const live = bodies(design);
    const entries = createEntries(world, live);
    entries[0].body.setTransform({ x: WORLD / PPM + 10, y: 0 }, 0);
    entries[0].body.setLinearVelocity({ x: 1, y: 0 });
    tickPhysics(live, { world, entries, updateFields: () => {} });
    expect(live[0].x).toBeCloseTo(WORLD);
    expect(live[0].vx).toBe(0);
    expect(live[0].vy).toBe(0);
  });
});
