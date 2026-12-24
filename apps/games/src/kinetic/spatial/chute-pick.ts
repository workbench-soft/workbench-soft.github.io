import { Quaternion, Ray, Vector3 } from 'three';
import type { DrawnMesh } from '../../shared/machine-drawn-path.ts';
import { add, dot, length, scale, sub, turn, unit, type V3 } from '../../shared/machine-tunnel-frame.ts';
import type { Solid } from './solid.ts';
import type { Vec3 } from './types.ts';

type Chute = Solid & { mesh: DrawnMesh };
export const isChute = (solid: Solid): solid is Chute => solid.mesh !== undefined;

/** Distance along the ray to the chute's surface, or null when the ray misses or passes its channel. */
export function chuteDistance({ center, q, mesh }: Chute, ray: Ray): number | null {
  const back = new Quaternion(...q).invert();
  const local = new Ray(
    ray.origin
      .clone()
      .sub(new Vector3(...center))
      .applyQuaternion(back),
    ray.direction.clone().applyQuaternion(back),
  );
  const corner = (i: number) => new Vector3().fromArray(mesh.vertices, mesh.indices[i] * 3);
  const hit = new Vector3();
  let nearest = Infinity;
  for (let i = 0; i < mesh.indices.length; i += 3)
    if (local.intersectTriangle(corner(i), corner(i + 1), corner(i + 2), false, hit))
      nearest = Math.min(nearest, hit.distanceTo(local.origin));
  return Number.isFinite(nearest) ? nearest : null;
}

/** Below this share of the level direction a run is a drop, where nothing can rest. */
const LEVEL = 0.3;

/** Centre of a part of half size `extent` set on the track, at the point of its centreline nearest to `at`. */
function seatOnTrack({ center, q, mesh }: Chute, at: Vec3, extent: Vec3, ball: boolean): Vec3 | null {
  const track = mesh.track.map((point) => add(center, turn([...q], point)));
  let best: { point: V3; along: V3 } | undefined;
  for (let i = 1; i < track.length; i++) {
    const run = sub(track[i], track[i - 1]);
    const share = Math.max(0, Math.min(1, dot(sub(at, track[i - 1]), run) / dot(run, run)));
    const point = add(track[i - 1], scale(run, share));
    if (!best || length(sub(at, point)) < length(sub(at, best.point))) best = { point, along: unit(run) };
  }
  if (!best) return null;
  const { point, along } = best;
  const level = Math.hypot(along[0], along[2]);
  if (level < LEVEL) return null;
  // On a slope a ball touches beside its lowest point, and a box stands on its uphill edge.
  const tilt = (Math.abs(along[1]) * (extent[0] * Math.abs(along[0]) + extent[2] * Math.abs(along[2]))) / level ** 2;
  return [point[0], point[1] - (ball ? extent[1] / level : extent[1] + tilt), point[2]];
}

/** Where a part rests on the nearest chute under the pointer, when that is closer than `reach`. */
export function seatUnder(ray: Ray, solids: readonly Solid[], reach: number, extent: Vec3, ball: boolean): Vec3 | null {
  let seat: Vec3 | null = null;
  for (const solid of solids) {
    const distance = isChute(solid) ? chuteDistance(solid, ray) : null;
    if (distance === null || distance >= reach) continue;
    reach = distance;
    seat = seatOnTrack(solid as Chute, ray.at(distance, new Vector3()).toArray(), extent, ball);
  }
  return seat;
}
