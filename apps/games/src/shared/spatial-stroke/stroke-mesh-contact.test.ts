import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import { quatFromAngle, type Quat } from '../machine-space.ts';
import type { V3 } from '../machine-tunnel-frame.ts';
import { prepareStrokeVolume, strokeVolumesContact } from './stroke-mesh-contact.ts';
import { compileStrokeMesh } from './stroke-mesh.ts';
import type { StrokeProfile } from './stroke-profile.ts';
import { trianglesContact, type Triangle } from './stroke-triangle-contact.ts';

const beam: StrokeProfile = { kind: 'beam', width: 10, height: 8 };
const chute: StrokeProfile = { kind: 'chute', width: 40, wall: 4, rimHeight: 20 };
const identity: Quat = [0, 0, 0, 1];
function volume(origin: V3, profile: StrokeProfile = beam, pose = identity, distance = 100) {
  const compiled = compileStrokeMesh(
    {
      version: 1,
      profile: 'test',
      nodes: [
        { x: 0, y: 0, z: 0, roll: 0 },
        { x: distance, y: 0, z: 0, roll: 0 },
      ],
    },
    profile,
  );
  assert.ok(compiled.ok);
  return prepareStrokeVolume(compiled.mesh, origin, pose);
}

describe('spatial stroke surface and volume contact', () => {
  it('keeps the same screen projection separate at a different depth', () => {
    const first = volume([0, 0, 0]);
    assert.equal(strokeVolumesContact(first, volume([0, 0, 15])), false);
    assert.equal(strokeVolumesContact(first, volume([0, 0, 9])), true);
  });
  it('detects a crossing between independently rotated world poses', () => {
    const first = volume([0, 0, 0]);
    const second = volume([50, -50, 0], beam, quatFromAngle(Math.PI / 2));
    assert.equal(strokeVolumesContact(first, second), true);
    assert.equal(strokeVolumesContact(second, first), true);
  });
  it('detects full containment without a crossing surface', () => {
    const inner = volume([20, 0, 0], { kind: 'beam', width: 2, height: 2 }, identity, 20);
    const outer = volume([0, 0, 0]);
    assert.equal(strokeVolumesContact(outer, inner), true);
    assert.equal(strokeVolumesContact(inner, outer), true);
  });
  it('keeps the hollow chute centre clear but detects a rim intersection', () => {
    const channel = volume([0, 0, 0], chute);
    const narrow = { kind: 'beam', width: 2, height: 2 } as const;
    assert.equal(strokeVolumesContact(channel, volume([20, -10, 0], narrow, identity, 20)), false);
    assert.equal(strokeVolumesContact(channel, volume([20, -10, 18], narrow, identity, 20)), true);
  });
  it('includes surface contact, leaving placement tolerance to the caller', () => {
    assert.equal(strokeVolumesContact(volume([0, 0, 0]), volume([100, 0, 0])), true);
    assert.equal(strokeVolumesContact(volume([0, 0, 0]), volume([100.01, 0, 0])), false);
  });
  it('separates coplanar triangles with overlapping bounding boxes', () => {
    const a: Triangle = [
      [0, 0, 0],
      [2, 0, 0],
      [0, 2, 0],
    ];
    const b: Triangle = [
      [2, 2, 0],
      [2, 1, 0],
      [1, 2, 0],
    ];
    assert.equal(trianglesContact(a, b), false);
    assert.equal(
      trianglesContact(a, [
        [2, 0, 0],
        [3, 0, 0],
        [2, 1, 0],
      ]),
      true,
    );
  });
});
