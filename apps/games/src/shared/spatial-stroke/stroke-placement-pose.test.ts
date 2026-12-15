import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import { SPATIAL_DEPTH, type Quat } from '../machine-space.ts';
import { WORLD } from '../machine.ts';
import type { TerrainPiece } from '../machine-terrain-types.ts';
import type { StrokeAllowance } from './stroke-admission.ts';
import { validateStrokePlacements, type StrokePlacement } from './stroke-placement-validation.ts';

const allowances = new Map<string, StrokeAllowance>([
  ['beam', { profile: { kind: 'beam', width: 10, height: 8 }, count: 2, materialUnits: 10000 }],
]);
const stroke = {
  version: 1,
  profile: 'beam',
  nodes: [
    { x: 0, y: 0, z: 0, roll: 0 },
    { x: 100, y: 0, z: 0, roll: 0 },
  ],
};
const base: StrokePlacement = { stroke, origin: [0, 0, 0], pose: [0, 0, 0, 1] };
const wall: TerrainPiece = { id: 'wall', shape: 'box', x: 50, y: 0, size: { w: 12, h: 20, d: 20 }, material: 'stone' };

function check(placement: StrokePlacement, terrain: TerrainPiece[] = []) {
  return validateStrokePlacements(0, [placement], allowances, terrain);
}

describe('spatial stroke placement pose and world bounds', () => {
  it('rejects non-finite origins and invalid quaternions', () => {
    for (const origin of [
      [NaN, 0, 0],
      [0, Infinity, 0],
      [0, 0, -Infinity],
    ] as const) {
      assert.deepEqual(check({ ...base, origin }, [wall]), { ok: false, reason: 'pose', index: 0 });
    }
    for (const pose of [
      [0, 0, 0, 0],
      [0, NaN, 0, 1],
      [0, 0, 0, 3],
    ] as Quat[]) {
      assert.deepEqual(check({ ...base, pose }, [wall]), { ok: false, reason: 'pose', index: 0 });
    }
  });

  it('tests the entire swept profile, not only the origin', () => {
    for (const origin of [
      [WORLD - 50, 0, 0],
      [0, WORLD - 1, 0],
      [0, 0, SPATIAL_DEPTH - 1],
    ] as const) {
      assert.deepEqual(check({ ...base, origin }), { ok: false, reason: 'world-bounds', index: 0 });
    }
    assert.equal(check({ ...base, origin: [WORLD - 110, 0, 0] }).ok, true);
    assert.deepEqual(
      check({ ...base, origin: [0, 0, SPATIAL_DEPTH - 50], pose: [0, -Math.SQRT1_2, 0, Math.SQRT1_2] }),
      {
        ok: false,
        reason: 'world-bounds',
        index: 0,
      },
    );
  });

  it('normalizes accepted pose drift before testing authored terrain', () => {
    const pose: Quat = [0, 0, 1, 1];
    const turnedWall = { ...wall, x: 0, y: 50 };
    assert.deepEqual(check({ ...base, pose }, [turnedWall]), {
      ok: false,
      reason: 'terrain-wall',
      index: 0,
      terrainId: 'wall',
    });
    assert.deepEqual(pose, [0, 0, 1, 1]);
  });

  it('identifies the rejected stroke in a multi-placement edit', () => {
    const result = validateStrokePlacements(0, [base, { ...base, origin: [WORLD, 0, 0] }], allowances, []);
    assert.deepEqual(result, { ok: false, reason: 'world-bounds', index: 1 });
  });
});
