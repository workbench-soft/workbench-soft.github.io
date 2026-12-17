import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import { quatFromAngle, type Quat } from '../machine-space.ts';
import type { TerrainPiece } from '../machine-terrain-types.ts';
import type { StrokeAllowance } from './stroke-admission.ts';
import { validateStrokePlacements, type StrokePlacement } from './stroke-placement-validation.ts';

const identity: Quat = [0, 0, 0, 1];
const beam = { kind: 'beam', width: 10, height: 8 } as const;
const chute = { kind: 'chute', width: 40, wall: 4, rimHeight: 20 } as const;
const allowances = new Map<string, StrokeAllowance>([
  ['beam', { profile: beam, count: 2, materialUnits: 10000 }],
  ['chute', { profile: chute, count: 2, materialUnits: 10000 }],
]);
const wall: TerrainPiece = {
  id: 'wall',
  shape: 'box',
  x: 50,
  y: 0,
  size: { w: 12, h: 20, d: 20 },
  material: 'stone',
};
function placement(profile = 'beam'): StrokePlacement {
  return {
    stroke: {
      version: 1,
      profile,
      nodes: [
        { x: 0, y: 0, z: 0, roll: 0 },
        { x: 100, y: 0, z: 0, roll: 0 },
      ],
    },
    origin: [0, 0, 0],
    pose: identity,
  };
}

describe('complete spatial stroke placement admission', () => {
  it('accepts a clear stroke and returns the aggregate budget calculation', () => {
    const result = validateStrokePlacements(3, [placement()], allowances, []);
    assert.equal(result.ok, true);
    if (result.ok) assert.equal(result.usage.profiles.get('beam')?.materialUnits, 1600);
  });
  it('rejects a wall crossing with its authored ID and stroke index', () => {
    const result = validateStrokePlacements(3, [placement()], allowances, [wall]);
    assert.deepEqual(result, { ok: false, reason: 'terrain-wall', index: 0, terrainId: 'wall' });
  });
  it('checks aggregate limits before terrain and preserves the budget reason', () => {
    const result = validateStrokePlacements(239, [placement(), placement()], allowances, [wall]);
    assert.equal(result.ok, false);
    if (!result.ok && result.reason === 'budget') assert.equal(result.budget.reason, 'parts');
  });
  it('does not treat the open centre of a U-channel as a collision', () => {
    const opening: TerrainPiece = {
      id: 'opening-test',
      shape: 'box',
      x: 50,
      y: -10,
      size: { w: 4, h: 4, d: 4 },
      material: 'stone',
    };
    assert.equal(validateStrokePlacements(0, [placement('chute')], allowances, [opening]).ok, true);
  });
  it('reports the first colliding stroke in the proposed set', () => {
    const result = validateStrokePlacements(0, [placement(), placement()], allowances, [wall]);
    assert.deepEqual(result, { ok: false, reason: 'terrain-wall', index: 0, terrainId: 'wall' });
  });
  it('uses the independent world poses of the stroke and authored wall', () => {
    const rotated: StrokePlacement = {
      ...placement(),
      origin: [50, 50, 0],
      pose: quatFromAngle(Math.PI / 2),
    };
    const result = validateStrokePlacements(0, [rotated], allowances, [{ ...wall, x: 50, y: 100 }]);
    assert.equal(result.ok, false);
    if (!result.ok) assert.equal(result.reason, 'terrain-wall');
  });
});
