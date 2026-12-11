import { Box3, Plane, Ray, Raycaster, Vector2, Vector3, type Camera } from 'three';
import type { Vec3 } from './types.ts';

/** A pickable surface in the physics frame: the axis-aligned box around a part or a wall. */
export type Surface = { id: string; min: Vec3; max: Vec3 };
export type Landing = { point: Vec3; on: string; normal: Vec3 };
/** Landing id of the grid plane at the current height. */
export const GRID = 'grid';

/** Ray through a pointer in normalised device coordinates, turned into the physics frame. */
export function pointerRay(camera: Camera, ndcX: number, ndcY: number): Ray {
  const caster = new Raycaster();
  caster.setFromCamera(new Vector2(ndcX, ndcY), camera);
  const { origin, direction } = caster.ray;
  return new Ray(new Vector3(origin.x, -origin.y, origin.z), new Vector3(direction.x, -direction.y, direction.z));
}

/** Outward normal of the box face nearest to a point on its surface. */
function faceNormal(box: Box3, p: Vector3): Vec3 {
  const gaps = [p.x - box.min.x, box.max.x - p.x, p.y - box.min.y, box.max.y - p.y, p.z - box.min.z, box.max.z - p.z];
  const face = gaps.indexOf(Math.min(...gaps));
  const normal: [number, number, number] = [0, 0, 0];
  normal[face >> 1] = face % 2 ? 1 : -1;
  return normal;
}

/** Nearest surface under the ray, else the grid plane at height `gridY`; null when both miss. */
export function land(ray: Ray, surfaces: Iterable<Surface>, gridY: number): Landing | null {
  let best: Landing | null = null;
  let nearest = Infinity;
  const hit = new Vector3();
  const box = new Box3();
  for (const surface of surfaces) {
    box.min.set(...surface.min);
    box.max.set(...surface.max);
    if (box.containsPoint(ray.origin) || !ray.intersectBox(box, hit)) continue;
    const distance = hit.distanceTo(ray.origin);
    if (distance >= nearest) continue;
    nearest = distance;
    best = { point: hit.toArray() as Vec3, on: surface.id, normal: faceNormal(box, hit) };
  }
  // y grows downward, so the plane's upward normal is -y: -y + gridY = 0.
  if (ray.intersectPlane(new Plane(new Vector3(0, -1, 0), gridY), hit) && hit.distanceTo(ray.origin) < nearest)
    best = { point: hit.toArray() as Vec3, on: GRID, normal: [0, -1, 0] };
  return best;
}

/** Centre that puts a box of half size `extent` on the landing, pushed out along the face normal. */
export function restOn(landing: Landing, extent: Vec3): Vec3 {
  const [x, y, z] = landing.point;
  const [nx, ny, nz] = landing.normal;
  return [x + nx * extent[0], y + ny * extent[1], z + nz * extent[2]];
}
