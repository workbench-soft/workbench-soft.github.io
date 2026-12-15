import type { V3 } from '../machine-tunnel-frame.ts';
import { trianglesContact, type Triangle } from './stroke-triangle-contact.ts';
import { STROKE_EPSILON } from './stroke-types.ts';

type Bounds = { min: V3; max: V3 };
type Entry = { triangle: Triangle; bounds: Bounds };
export type ContactIndex =
  | { bounds: Bounds; entries: readonly Entry[] }
  | { bounds: Bounds; left: ContactIndex; right: ContactIndex };

function boundsOf(points: readonly V3[]): Bounds {
  const min: [number, number, number] = [Infinity, Infinity, Infinity];
  const max: [number, number, number] = [-Infinity, -Infinity, -Infinity];
  for (const point of points) {
    for (const axis of [0, 1, 2] as const) {
      min[axis] = Math.min(min[axis], point[axis]);
      max[axis] = Math.max(max[axis], point[axis]);
    }
  }
  return { min, max };
}

function overlaps(a: Bounds, b: Bounds): boolean {
  return ([0, 1, 2] as const).every(
    (i) => a.min[i] <= b.max[i] + STROKE_EPSILON && b.min[i] <= a.max[i] + STROKE_EPSILON,
  );
}

function build(entries: Entry[]): ContactIndex {
  const bounds = boundsOf(entries.flatMap(({ bounds: { min, max } }) => [min, max]));
  if (entries.length <= 8) return { bounds, entries };
  const extent = bounds.max.map((n, i) => n - bounds.min[i]);
  const axis = extent.indexOf(Math.max(...extent));
  const centre = ({ bounds: { min, max } }: Entry) => min[axis] + max[axis];
  entries.sort((a, b) => centre(a) - centre(b));
  const middle = Math.floor(entries.length / 2);
  return { bounds, left: build(entries.slice(0, middle)), right: build(entries.slice(middle)) };
}

/** A balanced index of the actual surface, not the enclosing hull. */
export function indexStrokeSurface(points: readonly V3[], indices: Uint32Array): ContactIndex {
  const entries: Entry[] = [];
  for (let i = 0; i < indices.length; i += 3) {
    const triangle: Triangle = [points[indices[i]], points[indices[i + 1]], points[indices[i + 2]]];
    entries.push({ triangle, bounds: boundsOf(triangle) });
  }
  return build(entries);
}

export function indicesContact(a: ContactIndex, b: ContactIndex): boolean {
  if (!overlaps(a.bounds, b.bounds)) return false;
  if ('left' in a) return indicesContact(a.left, b) || indicesContact(a.right, b);
  if ('left' in b) return indicesContact(a, b.left) || indicesContact(a, b.right);
  return a.entries.some((p) =>
    b.entries.some((q) => overlaps(p.bounds, q.bounds) && trianglesContact(p.triangle, q.triangle)),
  );
}

export function surfaceBoundsOverlap(a: ContactIndex, b: ContactIndex): boolean {
  return overlaps(a.bounds, b.bounds);
}
