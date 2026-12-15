import { beforeAll, describe, expect, it } from 'vitest';
import { PPM } from '../machine-physics-bodies.ts';
import { add, dot, scale, type V3 } from '../machine-tunnel-frame.ts';
import { compileStrokeMesh, type StrokeMesh } from '../spatial-stroke/stroke-mesh.ts';
import type { SpatialStroke } from '../spatial-stroke/stroke-types.ts';
import { chooseCompatRapier } from './rapier-compat.ts';
import { loadRapier, rapier } from './rapier-load.ts';
import { strokeCollider } from './stroke-collider.ts';

beforeAll(() => {
  chooseCompatRapier();
  return loadRapier();
});

const stroke = (end: V3): SpatialStroke => ({
  version: 1,
  profile: 'chute',
  nodes: [[0, 0, 0], end].map(([x, y, z]) => ({ x, y, z, roll: 0 })),
});
const profile = { kind: 'chute', width: 64, wall: 4, rimHeight: 20 } as const;

function worldWith(mesh: StrokeMesh) {
  const R = rapier();
  const world = new R.World({ x: 0, y: 560 / PPM, z: 0 });
  world.timestep = 1 / 60;
  world.createCollider(strokeCollider(R, mesh, 0.6, 0), world.createRigidBody(R.RigidBodyDesc.fixed()));
  return world;
}

function ball(world: ReturnType<typeof worldWith>, [x, y, z]: V3) {
  const R = rapier();
  const body = world.createRigidBody(
    R.RigidBodyDesc.dynamic()
      .setTranslation(x / PPM, y / PPM, z / PPM)
      .setCcdEnabled(true),
  );
  world.createCollider(
    R.ColliderDesc.ball(10 / PPM)
      .setFriction(0.6)
      .setRestitution(0),
    body,
  );
  return body;
}

describe('Rapier stroke prototype', () => {
  it('supports a ball in the open channel but not a ball beyond its depth', () => {
    const result = compileStrokeMesh(stroke([200, 0, 0]), profile);
    if (!result.ok) throw Error(result.reason);
    const world = worldWith(result.mesh);
    try {
      const inside = ball(world, [100, -50, 0]);
      const outside = ball(world, [100, -50, 90]);
      for (let i = 0; i < 120; i++) world.step();
      expect(inside.translation().y * PPM).toBeGreaterThan(-13);
      expect(inside.translation().y * PPM).toBeLessThan(-7);
      expect(outside.translation().y * PPM).toBeGreaterThan(100);
    } finally {
      world.free();
    }
  });

  it('rolls along a slope with real depth rather than its screen projection', () => {
    const result = compileStrokeMesh(stroke([160, 80, 160]), profile);
    if (!result.ok) throw Error(result.reason);
    const { tangent, up } = result.frames[0];
    const start = add(scale(tangent, 25), scale(up, 20));
    const world = worldWith(result.mesh);
    try {
      const cargo = ball(world, start);
      for (let i = 0; i < 60; i++) world.step();
      const { x, y, z } = cargo.translation();
      const position: V3 = [x * PPM, y * PPM, z * PPM];
      expect(position[0] - start[0]).toBeGreaterThan(15);
      expect(position[2] - start[2]).toBeGreaterThan(15);
      expect(dot(position, up)).toBeGreaterThan(5);
      expect(dot(position, up)).toBeLessThan(25);
    } finally {
      world.free();
    }
  });
});
