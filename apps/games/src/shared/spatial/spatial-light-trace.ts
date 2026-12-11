import type { Rotation, Vector } from '@dimforge/rapier3d-deterministic-compat';
import type { Part } from '../machine.ts';
import { localRays } from '../machine-light-emit.ts';
import { isLightSource, type LightProfile } from '../machine-light-profile.ts';
import { lightOf } from '../machine-light-sources.ts';
import { BEAM_LENGTH, FOCUS_RADIUS, MAX_BEAMS, MAX_BOUNCES } from '../machine-light-trace.ts';
import { add, rotate } from './spatial-pose.ts';

/** A part where it stands in the spatial world, in planar pixels with depth `z`. */
export type SpatialPose = { part: Part; at: Vector; q: Rotation };
/** The first part along a ray, `max` px at most, ignoring part `skip`; `id` is unset for terrain. */
export type Cast = (origin: Vector, dir: Vector, max: number, skip: string) => SpatialHit | undefined;
export type SpatialHit = { id?: string; t: number; normal: Vector };
export type SpatialBeam = { from: Vector; to: Vector; focused: boolean };
export type SpatialLightTrace = { beams: SpatialBeam[]; hits: Map<string, { focused: boolean }> };
type Ray = { from: Vector; dir: Vector; skip: string; depth: number; focus?: Vector };

const scale = (v: Vector, k: number): Vector => ({ x: v.x * k, y: v.y * k, z: v.z * k });
const dot = (a: Vector, b: Vector) => a.x * b.x + a.y * b.y + a.z * b.z;
const unit = (v: Vector) => scale(v, 1 / (Math.hypot(v.x, v.y, v.z) || 1));

/** Turns `v` by `angle` about the unit axis `n`, the way the planar `rotate` turns about z. */
function turn(v: Vector, n: Vector, angle: number): Vector {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const cross = { x: n.y * v.z - n.z * v.y, y: n.z * v.x - n.x * v.z, z: n.x * v.y - n.y * v.x };
  return add(add(scale(v, c), scale(cross, s)), scale(n, dot(n, v) * (1 - c)));
}

/**
 * The spatial twin of `traceLight`: the same sources, optics and limits,
 * with rays that follow each part's quaternion and stop where `cast` says.
 */
export function traceSpatialLight(
  poses: readonly SpatialPose[],
  cast: Cast,
  lit: (p: Part, profile: LightProfile) => boolean,
): SpatialLightTrace {
  const byId = new Map(poses.map((pose) => [pose.part.id, pose]));
  const rays: Ray[] = [];
  for (const { part, at, q } of poses) {
    const profile = lightOf(part);
    if (!isLightSource(profile) || !lit(part, profile)) continue;
    for (const [ox, oy, dx, dy] of localRays(part, profile)) {
      const from = add(at, rotate(q, { x: ox, y: oy, z: 0 }));
      rays.push({ from, dir: rotate(q, { x: dx, y: dy, z: 0 }), skip: part.id, depth: 0 });
    }
  }
  const trace: SpatialLightTrace = { beams: [], hits: new Map() };
  for (let i = 0; i < rays.length && trace.beams.length < MAX_BEAMS; i++) {
    const ray = rays[i];
    const hit = cast(ray.from, ray.dir, BEAM_LENGTH, ray.skip);
    const to = add(ray.from, scale(ray.dir, hit?.t ?? BEAM_LENGTH));
    trace.beams.push({ from: ray.from, to, focused: !!ray.focus });
    const target = hit?.id === undefined ? undefined : byId.get(hit.id);
    if (!hit || !target) continue;
    const next = (from: Vector, dir: Vector, focus?: Vector) => {
      if (ray.depth < MAX_BOUNCES) rays.push({ from, dir, skip: target.part.id, depth: ray.depth + 1, focus });
    };
    const optic = lightOf(target.part);
    if (optic?.mode === 'mirror') {
      next(to, add(ray.dir, scale(hit.normal, -2 * dot(ray.dir, hit.normal))));
    } else if (optic?.mode === 'prism') {
      const axis = rotate(target.q, { x: 0, y: 0, z: 1 });
      for (const k of [-1, 1]) next(target.at, turn(ray.dir, axis, k * optic.split));
    } else if (optic?.mode === 'lens') {
      const focus = add(target.at, scale(ray.dir, optic.focal));
      const toward = add(focus, scale(to, -1));
      next(to, Math.hypot(toward.x, toward.y, toward.z) < 1e-6 ? ray.dir : unit(toward), focus);
    } else {
      const off = ray.focus && add(to, scale(ray.focus, -1));
      const near = !!off && Math.hypot(off.x, off.y, off.z) <= FOCUS_RADIUS;
      const seen = trace.hits.get(target.part.id);
      trace.hits.set(target.part.id, { focused: (seen?.focused ?? false) || near });
    }
  }
  return trace;
}
