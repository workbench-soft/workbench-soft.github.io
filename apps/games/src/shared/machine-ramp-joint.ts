import type { Part } from './machine.ts';
import { shapedSpec } from './machine-part-shape.ts';

function facingEnd(part: Part, other: Part, half: number) {
  const x = Math.cos(part.a),
    y = Math.sin(part.a);
  const sign = (other.x - part.x) * x + (other.y - part.y) * y >= 0 ? 1 : -1;
  return { x: part.x + sign * half * x, y: part.y + sign * half * y };
}

function withinEnd(angle: number, dx: number, dy: number, thickness: number) {
  const x = Math.cos(angle),
    y = Math.sin(angle);
  return Math.abs(dx * x + dy * y) <= thickness && Math.abs(dy * x - dx * y) <= thickness / 2;
}

/** Static ramps may overlap only at a nearly aligned end-to-end seam. */
export function joinedRampEnds(a: Part, b: Part): boolean {
  if (a.kind !== 'ramp' || b.kind !== 'ramp' || Math.abs(Math.sin(a.a - b.a)) > 0.05) return false;
  const sa = shapedSpec(a),
    sb = shapedSpec(b);
  const thickness = Math.min(sa.h, sb.h);
  const depth = Math.min(thickness, sa.w / 4, sb.w / 4);
  const centreX = b.x - a.x,
    centreY = b.y - a.y;
  const minimum = (sa.w + sb.w) / 2 - depth;
  if (
    Math.abs(centreX * Math.cos(a.a) + centreY * Math.sin(a.a)) < minimum ||
    Math.abs(centreX * Math.cos(b.a) + centreY * Math.sin(b.a)) < minimum
  )
    return false;
  const endA = facingEnd(a, b, sa.w / 2),
    endB = facingEnd(b, a, sb.w / 2);
  const dx = endB.x - endA.x,
    dy = endB.y - endA.y;
  return withinEnd(a.a, dx, dy, thickness) && withinEnd(b.a, dx, dy, thickness);
}
