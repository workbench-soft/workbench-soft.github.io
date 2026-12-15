import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import type { V3 } from '../machine-tunnel-frame.ts';
import type { StrokeAllowance } from './stroke-admission.ts';
import { validateStrokePlacements, type StrokePlacement } from './stroke-placement-validation.ts';

const allowances = new Map<string, StrokeAllowance>([
  ['beam', { profile: { kind: 'beam', width: 10, height: 8 }, count: 4, materialUnits: 50000 }],
  ['chute', { profile: { kind: 'chute', width: 40, wall: 4, rimHeight: 20 }, count: 4, materialUnits: 50000 }],
]);
function placement(profile: string, points: V3[]): StrokePlacement {
  return {
    stroke: { version: 1, profile, nodes: points.map(([x, y, z]) => ({ x, y, z, roll: 0 })) },
    origin: [0, 0, 0],
    pose: [0, 0, 0, 1],
  };
}
const straight: V3[] = [
  [0, 0, 0],
  [100, 0, 0],
];
function returnPath(depth: number): V3[] {
  return [
    [0, 0, 0],
    [200, 0, 0],
    [200, 200, 0],
    [100, 200, 0],
    [100, -100, depth],
  ];
}

describe('compiled stroke self-contact admission', () => {
  it('accepts ordinary connected beam and chute surfaces', () => {
    for (const profile of ['beam', 'chute']) {
      assert.equal(validateStrokePlacements(0, [placement(profile, straight)], allowances, []).ok, true);
    }
  });
  it('accepts a rounded beam corner', () => {
    const bent = placement('beam', [...straight, [100, 100, 0]]);
    assert.equal(validateStrokePlacements(0, [bent], allowances, []).ok, true);
  });
  it('rejects a crossing return path and reports the proposed index', () => {
    const proposals = [placement('beam', straight), placement('beam', returnPath(0))];
    const before = structuredClone(proposals);
    assert.deepEqual(validateStrokePlacements(0, proposals, allowances, []), {
      ok: false,
      reason: 'self-contact',
      index: 1,
    });
    assert.deepEqual(proposals, before);
  });
  it('accepts the same projected return path separated in depth', () => {
    assert.equal(validateStrokePlacements(0, [placement('beam', returnPath(60))], allowances, []).ok, true);
  });
  it('retains aggregate budget and world bounds precedence', () => {
    const crossing = placement('beam', returnPath(0));
    const budget = validateStrokePlacements(240, [crossing], allowances, []);
    assert.equal(budget.ok, false);
    if (!budget.ok) assert.equal(budget.reason, 'budget');
    assert.deepEqual(validateStrokePlacements(0, [{ ...crossing, origin: [8192, 0, 0] }], allowances, []), {
      ok: false,
      reason: 'world-bounds',
      index: 0,
    });
  });
});
