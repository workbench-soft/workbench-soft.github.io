import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import { quatFromAngle, type Quat } from '../machine-space.ts';
import type { V3 } from '../machine-tunnel-frame.ts';
import type { OrientedBox } from '../spatial/oriented-overlap.ts';
import { strokeBoxOverlap } from './stroke-box-overlap.ts';
import { compileStrokeMesh } from './stroke-mesh.ts';
import type { StrokeProfile } from './stroke-profile.ts';

const identity: Quat = [0, 0, 0, 1];
const origin: V3 = [0, 0, 0];
const beam = { kind: 'beam', width: 10, height: 8 } as const;
const chute = { kind: 'chute', width: 40, wall: 4, rimHeight: 20 } as const;
const vector = ([x, y, z]: V3) => ({ x, y, z });
function box(center: V3, half: V3, q = identity): OrientedBox {
  return { center: vector(center), half: vector(half), q: { x: q[0], y: q[1], z: q[2], w: q[3] } };
}
function track(profile: StrokeProfile, points: V3[] = [origin, [100, 0, 0]]) {
  const result = compileStrokeMesh(
    { version: 1, profile: 'track', nodes: points.map(([x, y, z]) => ({ x, y, z, roll: 0 })) },
    profile,
  );
  assert.ok(result.ok);
  return result.mesh;
}

describe('spatial stroke swept solid overlap', () => {
  it('detects a wall between two clear endpoints and a box buried entirely in the beam', () => {
    const mesh = track(beam);
    assert.equal(strokeBoxOverlap(mesh, origin, identity, box([50, 0, 0], [1, 20, 20])), true);
    assert.equal(strokeBoxOverlap(mesh, origin, identity, box([50, 0, 0], [1, 1, 1])), true);
    assert.equal(strokeBoxOverlap(mesh, origin, identity, box([50, 0, 30], [1, 20, 1])), false);
  });

  it('preserves the empty chute opening while detecting either rim and the floor', () => {
    const mesh = track(chute);
    assert.equal(strokeBoxOverlap(mesh, origin, identity, box([50, -10, 0], [2, 2, 2])), false);
    for (const z of [-18, 18])
      assert.equal(strokeBoxOverlap(mesh, origin, identity, box([50, -10, z], [1, 1, 1])), true);
    assert.equal(strokeBoxOverlap(mesh, origin, identity, box([50, 2, 0], [1, 1, 1])), true);
  });

  it('includes exact surface contact without expanding the stroke by a placement gap', () => {
    const mesh = track(chute);
    assert.equal(strokeBoxOverlap(mesh, origin, identity, box([50, -10, 14], [2, 2, 2])), true);
    assert.equal(strokeBoxOverlap(mesh, origin, identity, box([50, -10, 13.99], [2, 2, 2])), false);
  });

  it('honours both world poses rather than using their unrotated bounds', () => {
    const mesh = track(beam);
    const pose = quatFromAngle(Math.PI / 2);
    assert.equal(strokeBoxOverlap(mesh, [20, 30, 40], pose, box([20, 80, 40], [1, 1, 1], pose)), true);
    assert.equal(strokeBoxOverlap(mesh, [20, 30, 40], pose, box([70, 30, 40], [1, 1, 1])), false);
    const diagonal = quatFromAngle(-Math.PI / 4);
    assert.equal(strokeBoxOverlap(mesh, origin, identity, box([105, 5, 0], [10, 1, 1], diagonal)), false);
    assert.equal(strokeBoxOverlap(mesh, origin, identity, box([102, 0, 0], [10, 1, 1], diagonal)), true);
  });

  it('uses the rounded corner rather than the sharp path through its control node', () => {
    const mesh = track(beam, [origin, [100, 0, 0], [100, 0, 100]]);
    assert.equal(strokeBoxOverlap(mesh, origin, identity, box([100, 0, 0], [0.5, 0.5, 0.5])), false);
    assert.equal(strokeBoxOverlap(mesh, origin, identity, box([94, 0, 6], [1, 1, 1])), true);
  });
});
