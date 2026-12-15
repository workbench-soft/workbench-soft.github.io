import type { Quat } from '../machine-space.ts';
import { add, cross, dot, length, mulQuat, sub, turn, type V3 } from '../machine-tunnel-frame.ts';
import type { OrientedBox } from '../spatial/oriented-overlap.ts';
import type { StrokeMesh } from './stroke-mesh.ts';

type Triangle = readonly [V3, V3, V3];
const AXES: readonly V3[] = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];

/** Separate a set of points from a centred axis-aligned box along a candidate axis. */
function separated(points: readonly V3[], axis: V3, half: V3): boolean {
  const norm = length(axis);
  if (!norm) return false;
  const reach = half[0] * Math.abs(axis[0]) + half[1] * Math.abs(axis[1]) + half[2] * Math.abs(axis[2]);
  let lo = Infinity;
  let hi = -Infinity;
  for (const point of points) {
    const projection = dot(point, axis);
    lo = Math.min(lo, projection);
    hi = Math.max(hi, projection);
  }
  const epsilon = norm * 1e-7;
  return lo > reach + epsilon || hi < -reach - epsilon;
}

function triangleHitsBox(triangle: Triangle, half: V3): boolean {
  if (AXES.some((axis) => separated(triangle, axis, half))) return false;
  const [a, b, c] = triangle;
  const edges = [sub(b, a), sub(c, b), sub(a, c)];
  if (separated(triangle, cross(edges[0], edges[1]), half)) return false;
  for (const edge of edges) {
    for (const axis of AXES) {
      if (separated(triangle, cross(edge, axis), half)) return false;
    }
  }
  return true;
}

/** Signed solid angle at the box centre; a closed outward mesh encloses 4 pi steradians. */
function solidAngle([a, b, c]: Triangle): number {
  const [la, lb, lc] = [length(a), length(b), length(c)];
  return 2 * Math.atan2(dot(a, cross(b, c)), la * lb * lc + dot(a, b) * lc + dot(b, c) * la + dot(c, a) * lb);
}

/**
 * Contact-inclusive overlap with a closed compiled stroke, in physics coordinates.
 * Inputs have unit quaternions and positive box extents. The caller applies placement tolerance.
 * Test the actual swept solid, not its centreline or convex hull (the chute opening stays empty).
 */
export function strokeBoxOverlap(mesh: StrokeMesh, origin: V3, pose: Quat, box: OrientedBox): boolean {
  const { x, y, z, w } = box.q;
  const inverse: Quat = [-x, -y, -z, w];
  const rotation = mulQuat(inverse, pose);
  const offset = turn(inverse, sub(origin, [box.center.x, box.center.y, box.center.z]));
  const half: V3 = [box.half.x, box.half.y, box.half.z];
  const points: V3[] = [];
  for (let i = 0; i < mesh.vertices.length; i += 3) {
    const point: V3 = [mesh.vertices[i], mesh.vertices[i + 1], mesh.vertices[i + 2]];
    points.push(add(offset, turn(rotation, point)));
  }
  if (AXES.some((axis) => separated(points, axis, half))) return false;
  let winding = 0;
  for (let i = 0; i < mesh.indices.length; i += 3) {
    const triangle: Triangle = [points[mesh.indices[i]], points[mesh.indices[i + 1]], points[mesh.indices[i + 2]]];
    if (triangleHitsBox(triangle, half)) return true;
    winding += solidAngle(triangle);
  }
  // No surface crosses the box, but its whole volume may be buried inside the stroke.
  return Math.abs(winding) > 2 * Math.PI;
}
