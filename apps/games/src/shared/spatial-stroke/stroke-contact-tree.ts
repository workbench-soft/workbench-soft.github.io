import type { V3 } from '../machine-tunnel-frame.ts';
import { CONTACT_EPSILON, trianglesContact, type Triangle } from './stroke-triangle-contact.ts';

type MutableV3 = [number, number, number];
export type ContactBounds = { min: V3; max: V3 };
type Face = { triangle: Triangle; bounds: ContactBounds };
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
    const triangle: Triangle = [points[indices[i]], points[indices[i + 1]], points[indices[i + 2]]];
    faces.push({ triangle, bounds: boundsOf(triangle) });
  }
  return build(faces);
}

export function boundsContact(a: ContactBounds, b: ContactBounds): boolean {
  for (let axis = 0; axis < 3; axis++) {
    if (a.min[axis] > b.max[axis] + CONTACT_EPSILON || b.min[axis] > a.max[axis] + CONTACT_EPSILON) return false;
  }
  return true;
}

export function treesContact(a: ContactTree, b: ContactTree): boolean {
  if (!boundsContact(a.bounds, b.bounds)) return false;
  if ('left' in a) return treesContact(a.left, b) || treesContact(a.right, b);
  if ('left' in b) return treesContact(a, b.left) || treesContact(a, b.right);
  for (const face of a.faces) {
    for (const other of b.faces) {
      if (boundsContact(face.bounds, other.bounds) && trianglesContact(face.triangle, other.triangle)) return true;
    }
  }
  return false;
}
