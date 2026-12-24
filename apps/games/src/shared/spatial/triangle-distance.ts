import { add, cross, dot, length, scale, sub, type V3 } from '../machine-tunnel-frame.ts';

function edgeDistance(a: V3, b: V3): number {
  const along = sub(b, a);
  const t = Math.max(0, Math.min(1, -dot(a, along) / dot(along, along)));
  return length(add(a, scale(along, t)));
}

/** Distance from the origin to a triangle. */
export function triangleDistance(a: V3, b: V3, c: V3): number {
  const normal = cross(sub(b, a), sub(c, a));
  const sides = [cross(sub(b, a), a), cross(sub(c, b), b), cross(sub(a, c), c)].map((side) => dot(side, normal));
  // The origin's foot is inside when it lies on the same side of all three edges.
  if (sides.every((side) => side >= 0) || sides.every((side) => side <= 0))
    return Math.abs(dot(a, normal)) / length(normal);
  return Math.min(edgeDistance(a, b), edgeDistance(b, c), edgeDistance(c, a));
}
