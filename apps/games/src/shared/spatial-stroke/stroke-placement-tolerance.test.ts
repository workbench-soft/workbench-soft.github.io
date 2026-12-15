import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import { quatFromAngle, type Quat } from '../machine-space.ts';
import type { TerrainPiece } from '../machine-terrain-types.ts';
import type { StrokeAllowance } from './stroke-admission.ts';
import { compileStrokeMesh } from './stroke-mesh.ts';
import { validateStrokePlacements, type StrokePlacement } from './stroke-placement-validation.ts';
import { firstStrokeTerrainContact, firstStrokeTerrainObstruction } from './stroke-terrain-contact.ts';

const profile = { kind: 'beam', width: 10, height: 8 } as const;
const allowances = new Map<string, StrokeAllowance>([['beam', { profile, count: 2, materialUnits: 10000 }]]);
const pose: Quat = [0, 0, 0, 1];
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
  pose,
};
const support = (y: number): TerrainPiece => ({
  id: 'support',
  shape: 'box',
  x: 50,
  y,
  size: { w: 120, h: 20, d: 30 },
  material: 'stone',
});

function admit(piece: TerrainPiece, candidate = placement) {
  return validateStrokePlacements(0, [candidate], allowances, [piece]);
}

describe('spatial stroke box support placement tolerance', () => {
  it('accepts exact support contact and penetration up to 0.5 px', () => {
    for (const y of [14.01, 14, 13.75, 13.5]) assert.equal(admit(support(y)).ok, true);
    assert.deepEqual(admit(support(13.49)), { ok: false, reason: 'terrain-wall', index: 0, terrainId: 'support' });
  });
  it('keeps the exact physical contact query separate from the placement policy', () => {
    const result = compileStrokeMesh(placement.stroke, profile);
    assert.ok(result.ok);
    const terrain = [support(14)];
    assert.equal(firstStrokeTerrainContact(result.mesh, placement.origin, pose, terrain), 'support');
    assert.equal(firstStrokeTerrainObstruction(result.mesh, placement.origin, pose, terrain), undefined);
  });
  it('applies the tolerance in the rotated support frame', () => {
    const q = quatFromAngle(Math.PI / 2);
    const rotated: StrokePlacement = { ...placement, origin: [40, 20, 10], pose: q };
    const wall = { ...support(70), x: 26.5, z: 10, q };
    assert.equal(admit(wall, rotated).ok, true);
    assert.equal(admit({ ...wall, x: 26.75 }, rotated).ok, false);
  });
  it('still rejects a small box entirely buried inside the beam', () => {
    const buried = { ...support(0), size: { w: 2, h: 2, d: 2 } };
    assert.deepEqual(admit(buried), { ok: false, reason: 'terrain-wall', index: 0, terrainId: 'support' });
  });
  it('does not erase a thin barrier whose inset would be empty', () => {
    const thin = { ...support(0), size: { w: 0.8, h: 20, d: 20 } };
    assert.deepEqual(admit(thin), { ok: false, reason: 'terrain-wall', index: 0, terrainId: 'support' });
  });
});
