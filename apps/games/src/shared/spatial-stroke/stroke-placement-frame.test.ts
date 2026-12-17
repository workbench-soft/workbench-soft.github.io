import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import type { StrokeAllowance } from './stroke-admission.ts';
import { validateStrokePlacements, type StrokePlacement } from './stroke-placement-validation.ts';

const allowances = new Map<string, StrokeAllowance>([
  ['beam', { profile: { kind: 'beam', width: 10, height: 8 }, count: 2, materialUnits: 10000 }],
]);
const placement: StrokePlacement = {
  stroke: {
    version: 1,
    profile: 'beam',
    nodes: [
      { x: 0, y: 0, z: 0, roll: 0 },
      { x: 100, y: 0, z: 0, roll: 0 },
    ],
  },
  origin: [0, 0, 0],
  pose: [0, 0, 0, 1],
};

describe('spatial stroke placement frames', () => {
  it('rejects nonfinite world origins even in an empty terrain', () => {
    for (const origin of [
      [NaN, 0, 0],
      [0, Infinity, 0],
      [0, 0, -Infinity],
    ] as const) {
      assert.deepEqual(validateStrokePlacements(0, [{ ...placement, origin }], allowances, []), {
        ok: false,
        reason: 'geometry',
        index: 0,
      });
    }
  });
  it('rejects invalid quaternion lengths and nonfinite components', () => {
    for (const pose of [
      [0, 0, 0, 0],
      [0, 0, 0, 2],
      [0, NaN, 0, 1],
      [0, 0, Infinity, 1],
    ] as StrokePlacement['pose'][]) {
      assert.deepEqual(validateStrokePlacements(0, [placement, { ...placement, pose }], allowances, []), {
        ok: false,
        reason: 'geometry',
        index: 1,
      });
    }
  });
  it('accepts rounding drift in an otherwise unit quaternion', () => {
    assert.equal(
      validateStrokePlacements(0, [{ ...placement, pose: [0, 0, 0.6, 0.8000001] }], allowances, []).ok,
      true,
    );
  });
});
