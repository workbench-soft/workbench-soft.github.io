import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import { quatFromAngle, type Quat } from '../machine-space.ts';
import type { V3 } from '../machine-tunnel-frame.ts';
import type { StrokeAllowance } from './stroke-admission.ts';
import { validateStrokePlacements, type StrokePlacement } from './stroke-placement-validation.ts';
import { trianglesContact } from './stroke-triangle-contact.ts';

const allowances = new Map<string, StrokeAllowance>([
  ['beam', { profile: { kind: 'beam', width: 10, height: 8 }, count: 4, materialUnits: 10000 }],
  ['small', { profile: { kind: 'beam', width: 2, height: 2 }, count: 4, materialUnits: 10000 }],
  ['chute', { profile: { kind: 'chute', width: 40, wall: 4, rimHeight: 20 }, count: 2, materialUnits: 10000 }],
]);

function stroke(profile = 'beam', origin: V3 = [0, 0, 0], pose: Quat = [0, 0, 0, 1], length = 100): StrokePlacement {
  return {
    origin,
    pose,
    stroke: {
      version: 1,
      profile,
      nodes: [
        { x: 0, y: 0, z: 0, roll: 0 },
        { x: length, y: 0, z: 0, roll: 0 },
      ],
    },
  };
}

const validate = (...placements: StrokePlacement[]) => validateStrokePlacements(0, placements, allowances, []);
const pair = { ok: false, reason: 'stroke-contact', index: 1, otherIndex: 0 };

describe('posed spatial stroke contact', () => {
  it('rejects rotated beams crossing at the same depth', () => {
    assert.deepEqual(validate(stroke(), stroke('beam', [50, -50, 0], quatFromAngle(Math.PI / 2))), pair);
  });
  it('accepts the same projected crossing at a different depth', () => {
    assert.equal(validate(stroke(), stroke('beam', [50, -50, 11], quatFromAngle(Math.PI / 2))).ok, true);
  });
  it('finds a fully enclosed beam without any surface intersection', () => {
    assert.deepEqual(validate(stroke(), stroke('small', [20, 0, 0], undefined, 20)), pair);
    assert.deepEqual(validate(stroke('small', [20, 0, 0], undefined, 20), stroke()), pair);
  });
  it('preserves the opening of a chute but detects contact with its solid floor', () => {
    const chute = stroke('chute');
    assert.equal(validate(chute, stroke('small', [20, -10, 0], undefined, 30)).ok, true);
    assert.deepEqual(validate(chute, stroke('small', [20, 2, 0], undefined, 30)), pair);
  });
  it('reports coplanar end contact but accepts a positive gap', () => {
    assert.deepEqual(validate(stroke(), stroke('beam', [100, 0, 0])), pair);
    assert.equal(validate(stroke(), stroke('beam', [100.01, 0, 0])).ok, true);
  });
  it('reports both indices of the first colliding pair without altering the proposal', () => {
    const placements = [stroke('beam', [0, 0, 100]), stroke(), stroke('beam', [0, 0, 0])];
    const before = structuredClone(placements);
    assert.deepEqual(validate(...placements), { ...pair, index: 2, otherIndex: 1 });
    assert.deepEqual(placements, before);
  });
  it('separates disjoint coplanar triangles even when their axis-aligned bounds overlap', () => {
    const a = [
      [0, 0, 0],
      [4, 0, 0],
      [0, 4, 0],
    ] as const;
    const b = [
      [3, 3, 0],
      [4, 3, 0],
      [3, 4, 0],
    ] as const;
    assert.equal(trianglesContact(a, b), false);
    assert.equal(trianglesContact(b, a), false);
    assert.equal(
      trianglesContact(a, [
        [2, 2, 0],
        [3, 2, 0],
        [2, 3, 0],
      ]),
      true,
    );
  });
});
