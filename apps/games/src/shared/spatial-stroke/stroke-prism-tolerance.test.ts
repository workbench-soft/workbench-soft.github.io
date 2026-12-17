import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import { quatFromAngle, type Quat } from '../machine-space.ts';
import type { TerrainPiece } from '../machine-terrain-types.ts';
import type { V3 } from '../machine-tunnel-frame.ts';
import { compileStrokeMesh } from './stroke-mesh.ts';
import { firstStrokeTerrainContact, firstStrokeTerrainObstruction } from './stroke-terrain-contact.ts';

const identity: Quat = [0, 0, 0, 1];
function beam(length = 80, width = 10, height = 8) {
  const result = compileStrokeMesh(
    {
      version: 1,
      profile: 'beam',
      nodes: [
        { x: 0, y: 0, z: 0, roll: 0 },
        { x: length, y: 0, z: 0, roll: 0 },
      ],
    },
    { kind: 'beam', width, height },
  );
  assert.ok(result.ok);
  return result.mesh;
}
const ramp: TerrainPiece = {
  id: 'ramp',
  shape: 'ramp',
  x: 50,
  y: 0,
  size: { w: 120, h: 20, d: 30 },
  material: 'stone',
};
const support: TerrainPiece = {
  ...ramp,
  id: 'polygon',
  shape: 'polygon',
  y: 14,
  points: [
    [-60, -10],
    [60, -10],
    [60, 10],
    [-60, 10],
  ],
};

describe('convex spatial stroke support tolerance', () => {
  it('allows contact and 0.5 px penetration normal to the sloping ramp face', () => {
    const angle = Math.atan2(-20, 120);
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const pose = quatFromAngle(angle);
    const origin = (depth: number): V3 => [50 - 40 * c + (4 - depth) * s, -40 * s - (4 - depth) * c, 0];
    const mesh = beam();
    assert.equal(firstStrokeTerrainContact(mesh, origin(0), pose, [ramp]), ramp.id);
    assert.equal(firstStrokeTerrainObstruction(mesh, origin(0.5), pose, [ramp]), undefined);
    assert.equal(firstStrokeTerrainObstruction(mesh, origin(0.51), pose, [ramp]), ramp.id);
  });
  it('retains the fixed face tolerance for both polygon windings and depth faces', () => {
    const mesh = beam();
    const origin: V3 = [10, 0, 0];
    for (const points of [support.points!, support.points!.toReversed()]) {
      const wall = { ...support, points };
      assert.equal(firstStrokeTerrainObstruction(mesh, origin, identity, [{ ...wall, y: 13.5 }]), undefined);
      assert.equal(firstStrokeTerrainObstruction(mesh, origin, identity, [{ ...wall, y: 13.49 }]), wall.id);
      assert.equal(firstStrokeTerrainObstruction(mesh, origin, identity, [{ ...wall, y: 0, z: 19.5 }]), undefined);
      assert.equal(firstStrokeTerrainObstruction(mesh, origin, identity, [{ ...wall, y: 0, z: 19.49 }]), wall.id);
    }
  });
  it('retains containment and a thin polygon barrier without a positive inset core', () => {
    const mesh = beam();
    for (const half of [1, 0.4]) {
      const wall: TerrainPiece = {
        ...support,
        y: 0,
        points: [
          [-half, -1],
          [half, -1],
          [half, 1],
          [-half, 1],
        ],
        size: { w: 2 * half, h: 2, d: 2 },
      };
      assert.equal(firstStrokeTerrainObstruction(mesh, [10, 0, 0], identity, [wall]), wall.id);
    }
  });
  it('does not create an artificial gap at a composed arc sector seam', () => {
    const arc: TerrainPiece = { ...ramp, id: 'arc', shape: 'arc', x: 0, size: { w: 40, h: 8, d: 20 } };
    const angle = Math.PI / 4;
    const origin: V3 = [35 * Math.cos(angle), 35 * Math.sin(angle), 0];
    const mesh = beam(2, 0.5, 0.5);
    assert.equal(firstStrokeTerrainObstruction(mesh, origin, quatFromAngle(angle), [arc]), arc.id);
  });
});
