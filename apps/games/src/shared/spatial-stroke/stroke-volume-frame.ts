import type { Quat } from '../machine-space.ts';
import { add, cross, dot, length, mulQuat, sub, turn, type V3 } from '../machine-tunnel-frame.ts';
import type { StrokeMesh } from './stroke-mesh.ts';

export function meshInFrame(mesh: StrokeMesh, origin: V3, pose: Quat, frameOrigin: V3, framePose: Quat): V3[] {
  const [x, y, z, w] = framePose;
  const inverse: Quat = [-x, -y, -z, w];
  const rotation = mulQuat(inverse, pose);
  const offset = turn(inverse, sub(origin, frameOrigin));
  const points: V3[] = [];
  for (let i = 0; i < mesh.vertices.length; i += 3) {
    const point: V3 = [mesh.vertices[i], mesh.vertices[i + 1], mesh.vertices[i + 2]];
    points.push(add(offset, turn(rotation, point)));
  }
  return points;
}

/** Signed solid angle at the origin; a closed outward mesh encloses 4 pi steradians. */
function solidAngle(a: V3, b: V3, c: V3): number {
  const [la, lb, lc] = [length(a), length(b), length(c)];
  return 2 * Math.atan2(dot(a, cross(b, c)), la * lb * lc + dot(a, b) * lc + dot(b, c) * la + dot(c, a) * lb);
}

/** Use only when the candidate point is not on the surface. */
export function meshEnclosesPoint(points: readonly V3[], indices: Uint32Array, point: V3): boolean {
  let winding = 0;
  for (let i = 0; i < indices.length; i += 3) {
    winding += solidAngle(
      sub(points[indices[i]], point),
      sub(points[indices[i + 1]], point),
      sub(points[indices[i + 2]], point),
    );
  }
  return Math.abs(winding) > 2 * Math.PI;
}
