import { cross, dot, length, sub, type V3 } from '../machine-tunnel-frame.ts';
import { STROKE_EPSILON } from './stroke-types.ts';

export type Triangle = readonly [V3, V3, V3];

const edges = ([a, b, c]: Triangle): Triangle => [sub(b, a), sub(c, b), sub(a, c)];

function separated(a: Triangle, b: Triangle, axis: V3): boolean {
  const norm = length(axis);
  if (!norm) return false;
  const anchor = a[0];
  const p = a.map((point) => dot(sub(point, anchor), axis));
  const q = b.map((point) => dot(sub(point, anchor), axis));
  const epsilon = norm * STROKE_EPSILON;
  return Math.max(...p) < Math.min(...q) - epsilon || Math.max(...q) < Math.min(...p) - epsilon;
}

/** Contact-inclusive separating axes for two nondegenerate triangles, including coplanar faces. */
export function trianglesContact(a: Triangle, b: Triangle): boolean {
  const ea = edges(a);
  const eb = edges(b);
  const na = cross(ea[0], ea[1]);
  const nb = cross(eb[0], eb[1]);
  if (separated(a, b, na) || separated(a, b, nb)) return false;
  for (const u of ea) {
    // Edge normals in each face plane also separate disjoint coplanar triangles.
    if (separated(a, b, cross(na, u))) return false;
    for (const v of eb) if (separated(a, b, cross(u, v))) return false;
  }
  return !eb.some((v) => separated(a, b, cross(nb, v)));
}
