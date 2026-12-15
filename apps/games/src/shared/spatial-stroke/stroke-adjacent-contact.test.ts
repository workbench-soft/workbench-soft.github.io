import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import type { V3 } from '../machine-tunnel-frame.ts';
import { contactTree, treeSelfContact, treesContact } from './stroke-contact-tree.ts';
import { compileStrokeMesh } from './stroke-mesh.ts';
import type { StrokeProfile } from './stroke-profile.ts';
import { meshInFrame } from './stroke-volume-frame.ts';

const base: V3[] = [
  [0, 0, 0],
  [4, 0, 0],
  [0, 4, 0],
];
function edgeContact(point: V3) {
  return treeSelfContact(contactTree([...base, point], Uint32Array.of(0, 1, 2, 1, 0, 3)));
}
function vertexContact(a: V3, b: V3) {
  return treeSelfContact(contactTree([...base, a, b], Uint32Array.of(0, 1, 2, 0, 3, 4)));
}

describe('stroke self-contact beyond shared topology', () => {
  it('allows flat or folded neighboring triangles on different sides of the shared edge', () => {
    assert.equal(edgeContact([0, -4, 0]), false);
    assert.equal(edgeContact([0, 0, 4]), false);
    assert.equal(edgeContact([0, 4, 0.001]), false);
  });
  it('rejects overlapping coplanar faces sharing an edge, including partial overlap', () => {
    assert.equal(edgeContact([2, 1, 0]), true);
    assert.equal(edgeContact([6, 1, 0]), true);
  });
  it('rejects coplanar overlap beyond a shared vertex but permits disjoint sectors', () => {
    assert.equal(vertexContact([1, 2, 0], [2, 1, 0]), true);
    assert.equal(vertexContact([2, 0, 0], [1, -1, 0]), true);
    assert.equal(vertexContact([-2, 0, 0], [0, -2, 0]), false);
  });
  it('checks both directions of the intersection line of noncoplanar vertex sectors', () => {
    assert.equal(vertexContact([2, 0, -1], [2, 0, 1]), true);
    assert.equal(vertexContact([2, 0, 1], [2, 0, -1]), true);
    assert.equal(vertexContact([-2, 0, 1], [-2, 0, -1]), false);
    assert.equal(vertexContact([0, -2, 1], [0, -2, -1]), false);
  });
  it('rejects duplicate faces but not a face compared with itself', () => {
    const single = contactTree(base, Uint32Array.of(0, 1, 2));
    assert.equal(treeSelfContact(single), false);
    assert.equal(treesContact(single, single), true);
    assert.equal(treeSelfContact(contactTree(base, Uint32Array.of(0, 1, 2, 2, 0, 1))), true);
  });
  it('accepts straight, rounded and rolled compiled beams and hollow chutes in world coordinates', () => {
    const profiles: StrokeProfile[] = [
      { kind: 'beam', width: 10, height: 8 },
      { kind: 'chute', width: 40, wall: 4, rimHeight: 20 },
    ];
    const path: V3[] = [
      [0, 0, 0],
      [300, 0, 0],
      [300, 0, 300],
      [300, 300, 300],
    ];
    for (const profile of profiles) {
      for (const [points, roll] of [
        [path.slice(0, 2), 0],
        [path, 0],
        [path, Math.PI / 6],
      ] as const) {
        const result = compileStrokeMesh(
          { version: 1, profile: profile.kind, nodes: points.map(([x, y, z], i) => ({ x, y, z, roll: i * roll })) },
          profile,
        );
        assert.ok(result.ok);
        const world = meshInFrame(
          result.mesh,
          [15, -32, 40],
          [0, 0, Math.sin(0.3), Math.cos(0.3)],
          [0, 0, 0],
          [0, 0, 0, 1],
        );
        assert.equal(treeSelfContact(contactTree(world, result.mesh.indices)), false, `${profile.kind} roll=${roll}`);
      }
    }
  });
});
