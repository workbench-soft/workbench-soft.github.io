import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import { quatFromAngle, type Quat } from '../machine-space.ts';
import type { TerrainPiece } from '../machine-terrain-types.ts';
import type { V3 } from '../machine-tunnel-frame.ts';
import { compileStrokeMesh } from './stroke-mesh.ts';
import { firstStrokeTerrainContact } from './stroke-terrain-contact.ts';

const identity: Quat = [0, 0, 0, 1];
const origin: V3 = [0, 0, 0];
const piece = (shape: TerrainPiece['shape'], x: number, y: number, w: number, h: number): TerrainPiece => ({
  id: shape,
  shape,
  x,
  y,
  size: { w, h, d: 20 },
  material: 'stone',
});
function beam(length = 100, width = 10, height = 8) {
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

describe('spatial stroke authored terrain contacts', () => {
  it('uses actual depth and the physics fallback for omitted depth', () => {
    const mesh = beam();
    const wall = piece('box', 50, 0, 20, 20);
    assert.equal(firstStrokeTerrainContact(mesh, [0, 0, 100], identity, [wall]), undefined);
    assert.equal(
      firstStrokeTerrainContact(mesh, [0, 0, 100], identity, [{ ...wall, size: { w: 20, h: 20 } }]),
      wall.id,
    );
  });

  it('does not block the open triangle over a ramp', () => {
    const mesh = beam(20, 2, 2);
    const ramp = piece('ramp', 50, 0, 40, 40);
    assert.equal(firstStrokeTerrainContact(mesh, [25, -15, 0], identity, [ramp]), undefined);
    assert.equal(firstStrokeTerrainContact(mesh, [55, -10, 0], identity, [ramp]), ramp.id);
  });

  it('preserves the empty interior of a curved wall and handles its world rotation', () => {
    const mesh = beam(10, 2, 2);
    const arc = piece('arc', 0, 0, 40, 8);
    assert.equal(firstStrokeTerrainContact(mesh, [5, 10, 0], identity, [arc]), undefined);
    assert.equal(firstStrokeTerrainContact(mesh, [25, 25, 0], identity, [arc]), arc.id);
    const rotated = { ...arc, q: quatFromAngle(Math.PI / 2) };
    assert.equal(firstStrokeTerrainContact(mesh, [-30, 25, 0], identity, [rotated]), arc.id);
    assert.equal(firstStrokeTerrainContact(mesh, [25, 25, 0], identity, [rotated]), undefined);
  });

  it('detects a convex prism completely buried inside the stroke and reports the first wall', () => {
    const wall = {
      ...piece('polygon', 50, 0, 2, 2),
      size: { w: 2, h: 2, d: 2 },
      points: [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ] as const,
    };
    assert.equal(firstStrokeTerrainContact(beam(), origin, identity, [wall, piece('box', 50, 0, 20, 20)]), wall.id);
    assert.equal(
      firstStrokeTerrainContact(beam(), origin, identity, [{ ...wall, points: wall.points.toReversed() }]),
      wall.id,
    );
  });

  it('handles the degenerate inner vertex of a solid quarter-circle', () => {
    const arc = piece('arc', 0, 0, 40, 40);
    assert.equal(firstStrokeTerrainContact(beam(10, 2, 2), [5, 10, 0], identity, [arc]), arc.id);
  });
});
