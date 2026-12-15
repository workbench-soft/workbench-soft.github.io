import assert from 'node:assert/strict';
import { describe, it } from 'vitest';
import type { V3 } from '../machine-tunnel-frame.ts';
import { contactTree, treeSelfContact, treesContact } from './stroke-contact-tree.ts';

const base: V3[] = [
  [0, 0, 0],
  [4, 0, 0],
  [0, 4, 0],
];
const crossing: V3[] = [
  [1, 1, -2],
  [1, 1, 2],
  [2, 1, 0],
];
function independentFaces(points: V3[]) {
  return contactTree(points, Uint32Array.from(points.keys()));
}

describe('nonadjacent stroke surface self-contact', () => {
  it('ignores the shared edge and vertex of connected faces', () => {
    const points: V3[] = [...base, [4, 4, 0], [-2, 0, 1], [0, -2, 1]];
    const tree = contactTree(points, Uint32Array.of(0, 1, 2, 1, 3, 2, 0, 4, 5));
    assert.equal(treeSelfContact(tree), false);
    assert.equal(treesContact(tree, tree), true);
  });
  it('detects a crossing of disjoint-index triangles', () => {
    assert.equal(treeSelfContact(independentFaces([...base, ...crossing])), true);
  });
  it('does not confuse coincident positions with shared topology', () => {
    assert.equal(treeSelfContact(independentFaces([...base, ...base])), true);
  });
  it('keeps separated depths clear', () => {
    const shifted: V3[] = base.map(([x, y, z]) => [x, y, z + 1]);
    assert.equal(treeSelfContact(independentFaces([...base, ...shifted])), false);
  });
  it('finds contact across different branches of the tree', () => {
    const points: V3[] = [...base, ...crossing];
    for (const offset of [-40, -30, -20, -10, 10, 20, 30, 40]) {
      points.push(...base.map(([x, y, z]): V3 => [x + offset, y, z]));
    }
    const tree = independentFaces(points);
    assert.ok('left' in tree);
    assert.equal(treeSelfContact(tree.left), false);
    assert.equal(treeSelfContact(tree.right), false);
    assert.equal(treeSelfContact(tree), true);
  });
});
