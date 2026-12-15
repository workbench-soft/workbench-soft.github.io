import type { V3 } from '../machine-tunnel-frame.ts';
import { selfContactPair } from './stroke-adjacent-contact.ts';
import { CONTACT_EPSILON, trianglesContact, type Triangle } from './stroke-triangle-contact.ts';

type MutableV3 = [number, number, number];
export type ContactBounds = { min: V3; max: V3 };
type Face = { triangle: Triangle; bounds: ContactBounds; vertices: readonly [number, number, number] };
export type ContactTree = { bounds: ContactBounds } & (
  | { faces: readonly Face[] }
  | { left: ContactTree; right: ContactTree }
);

function boundsOf(points: readonly V3[]): ContactBounds {
  const min: MutableV3 = [Infinity, Infinity, Infinity];
  const max: MutableV3 = [-Infinity, -Infinity, -Infinity];
  for (const point of points) {
    for (let axis = 0; axis < 3; axis++) {
      min[axis] = Math.min(min[axis], point[axis]);
      max[axis] = Math.max(max[axis], point[axis]);
    }
  }
  return { min, max };
}

function build(faces: Face[]): ContactTree {
  const bounds = boundsOf(faces.flatMap(({ bounds: box }) => [box.min, box.max]));
  if (faces.length <= 8) return { bounds, faces };
  const lengths = bounds.max.map((n, axis) => n - bounds.min[axis]);
  const axis = lengths.indexOf(Math.max(...lengths));
  faces.sort((a, b) => a.bounds.min[axis] + a.bounds.max[axis] - b.bounds.min[axis] - b.bounds.max[axis]);
  const middle = Math.floor(faces.length / 2);
  return { bounds, left: build(faces.slice(0, middle)), right: build(faces.slice(middle)) };
}

/** Reusable broad phase for a nonempty closed mesh. */
export function contactTree(points: readonly V3[], indices: Uint32Array): ContactTree {
  const faces: Face[] = [];
  for (let i = 0; i < indices.length; i += 3) {
    const vertices: Face['vertices'] = [indices[i], indices[i + 1], indices[i + 2]];
    const triangle: Triangle = [points[vertices[0]], points[vertices[1]], points[vertices[2]]];
    faces.push({ triangle, bounds: boundsOf(triangle), vertices });
  }
  return build(faces);
}

export function boundsContact(a: ContactBounds, b: ContactBounds): boolean {
  for (let axis = 0; axis < 3; axis++) {
    if (a.min[axis] > b.max[axis] + CONTACT_EPSILON || b.min[axis] > a.max[axis] + CONTACT_EPSILON) return false;
  }
  return true;
}

function facesContact(a: Face, b: Face, testPair: (a: Face, b: Face) => boolean): boolean {
  return boundsContact(a.bounds, b.bounds) && testPair(a, b) && trianglesContact(a.triangle, b.triangle);
}

export function treesContact(
  a: ContactTree,
  b: ContactTree,
  testPair: (a: Face, b: Face) => boolean = () => true,
): boolean {
  if (!boundsContact(a.bounds, b.bounds)) return false;
  if ('left' in a) return treesContact(a.left, b, testPair) || treesContact(a.right, b, testPair);
  if ('left' in b) return treesContact(a, b.left, testPair) || treesContact(a, b.right, testPair);
  for (const face of a.faces) {
    for (const other of b.faces) {
      if (facesContact(face, other, testPair)) return true;
    }
  }
  return false;
}

/** Detect intersections outside the permitted shared indexed topology. */
export function treeSelfContact(tree: ContactTree): boolean {
  if ('left' in tree) {
    return (
      treeSelfContact(tree.left) || treeSelfContact(tree.right) || treesContact(tree.left, tree.right, selfContactPair)
    );
  }
  // Each unordered pair in a leaf only needs one comparison.
  for (let i = 0; i < tree.faces.length; i++) {
    for (let j = i + 1; j < tree.faces.length; j++) {
      if (facesContact(tree.faces[i], tree.faces[j], selfContactPair)) return true;
    }
  }
  return false;
}
