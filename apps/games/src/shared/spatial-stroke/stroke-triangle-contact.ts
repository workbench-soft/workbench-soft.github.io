import { cross, dot, length, scale, sub, type V3 } from '../machine-tunnel-frame.ts';

export type Triangle = readonly [V3, V3, V3];
export const CONTACT_EPSILON = 1e-7;

function edges([a, b, c]: Triangle): readonly V3[] {
  return [sub(b, a), sub(c, b), sub(a, c)];
}

function separates(a: Triangle, b: Triangle, raw: V3): boolean {
  const norm = length(raw);
  if (norm === 0) return false;
  const axis = scale(raw, 1 / norm);
  const a0 = dot(a[0], axis);
  const a1 = dot(a[1], axis);
  const a2 = dot(a[2], axis);
  const b0 = dot(b[0], axis);
  const b1 = dot(b[1], axis);
  const b2 = dot(b[2], axis);
  return (
    Math.min(a0, a1, a2) > Math.max(b0, b1, b2) + CONTACT_EPSILON ||
    Math.min(b0, b1, b2) > Math.max(a0, a1, a2) + CONTACT_EPSILON
  );
}

/** Separating axes of two nondegenerate triangles, including coplanar edge normals. */
export function trianglesContact(a: Triangle, b: Triangle): boolean {
  const ea = edges(a);
  const eb = edges(b);
  const na = cross(ea[0], ea[1]);
  const nb = cross(eb[0], eb[1]);
  if (separates(a, b, na) || separates(a, b, nb)) return false;
  for (const u of ea) {
    if (separates(a, b, cross(na, u))) return false;
    for (const v of eb) if (separates(a, b, cross(u, v))) return false;
  }
  for (const v of eb) if (separates(a, b, cross(nb, v))) return false;
  return true;
}
