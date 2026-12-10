import type { Part } from './machine.ts';
import { shapedSpec } from './machine-part-shape.ts';
import { LAMP_SHADE, lightOf } from './machine-light-sources.ts';
import { isLightSource, type LightProfile } from './machine-light-profile.ts';
import { hitShape, rotate, type LightShape } from './machine-light-geometry.ts';

export type Beam = { x1: number; y1: number; x2: number; y2: number; focused: boolean };
export type LightTrace = { beams: Beam[]; hits: Map<string, { focused: boolean }> };
type Ray = { x: number; y: number; dx: number; dy: number; skip: string; depth: number; focus?: [number, number] };

export const MAX_BEAMS = 48;
export const MAX_BOUNCES = 8;
export const BEAM_LENGTH = 1600;
/** A ray through a lens heats what it hits this close to the focus. */
export const FOCUS_RADIUS = 30;

const profileOf = lightOf;

function emit(p: Part, profile: LightProfile, rays: Ray[]) {
  const spec = shapedSpec(p);
  const side = p.flip ? -1 : 1;
  const [ax, ay] = [Math.cos(p.a) * side, Math.sin(p.a) * side];
  const ray = (x: number, y: number, dx: number, dy: number) => rays.push({ x, y, dx, dy, skip: p.id, depth: 0 });
  if (profile.mode === 'laser') ray(p.x, p.y, ax, ay);
  if (profile.mode === 'torch') for (const k of [-1, 0, 1]) ray(p.x, p.y, ...rotate(ax, ay, k * profile.cone));
  if (profile.mode === 'sun')
    for (const k of [-1, 0, 1]) ray(p.x + (ax * k * spec.w) / 3, p.y + (ay * k * spec.w) / 3, -ay * side, ax * side);
  if (profile.mode === 'lamp') {
    const [ox, oy] = rotate(side * LAMP_SHADE.x * spec.w, LAMP_SHADE.y * spec.h, p.a);
    const [dx, dy] = rotate(side * Math.cos(LAMP_SHADE.tilt), Math.sin(LAMP_SHADE.tilt), p.a);
    for (const k of [-1, 0, 1]) ray(p.x + ox, p.y + oy, ...rotate(dx, dy, k * profile.cone));
  }
}

/**
 * Follows every ray of the lit sources through the scene in part order.
 * Pure geometry, so the physics tick, the 2D canvas and the 3D view agree.
 */
export function traceLight(parts: readonly Part[], lit: (p: Part, profile: LightProfile) => boolean): LightTrace {
  const shapes: LightShape[] = parts.map((p) => {
    const spec = shapedSpec(p);
    return { id: p.id, x: p.x, y: p.y, a: p.a, w: spec.w, h: spec.h, round: !!spec.sphere };
  });
  const byId = new Map(parts.map((p) => [p.id, p]));
  const rays: Ray[] = [];
  for (const p of parts) {
    const profile = profileOf(p);
    if (isLightSource(profile) && lit(p, profile)) emit(p, profile, rays);
  }
  const trace: LightTrace = { beams: [], hits: new Map() };
  for (let i = 0; i < rays.length && trace.beams.length < MAX_BEAMS; i++) {
    const ray = rays[i];
    let best: { shape: LightShape; t: number; nx: number; ny: number } | undefined;
    for (const shape of shapes) {
      if (shape.id === ray.skip) continue;
      const hit = hitShape(shape, ray.x, ray.y, ray.dx, ray.dy, 1e-6, best?.t ?? BEAM_LENGTH);
      if (hit) best = { shape, ...hit };
    }
    const t = best?.t ?? BEAM_LENGTH;
    const [hx, hy] = [ray.x + ray.dx * t, ray.y + ray.dy * t];
    trace.beams.push({ x1: ray.x, y1: ray.y, x2: hx, y2: hy, focused: !!ray.focus });
    if (!best) continue;
    const target = byId.get(best.shape.id) as Part;
    const optic = profileOf(target);
    const next = (x: number, y: number, dx: number, dy: number, focus?: [number, number]) => {
      if (ray.depth < MAX_BOUNCES) rays.push({ x, y, dx, dy, skip: target.id, depth: ray.depth + 1, focus });
    };
    if (optic?.mode === 'mirror') {
      const dot = ray.dx * best.nx + ray.dy * best.ny;
      next(hx, hy, ray.dx - 2 * dot * best.nx, ray.dy - 2 * dot * best.ny);
    } else if (optic?.mode === 'prism') {
      for (const k of [-1, 1]) next(target.x, target.y, ...rotate(ray.dx, ray.dy, k * optic.split));
    } else if (optic?.mode === 'lens') {
      const fx = target.x + ray.dx * optic.focal;
      const fy = target.y + ray.dy * optic.focal;
      const len = Math.hypot(fx - hx, fy - hy);
      if (len < 1e-6) next(hx, hy, ray.dx, ray.dy, [fx, fy]);
      else next(hx, hy, (fx - hx) / len, (fy - hy) / len, [fx, fy]);
    } else {
      const near = !!ray.focus && Math.hypot(hx - ray.focus[0], hy - ray.focus[1]) <= FOCUS_RADIUS;
      const seen = trace.hits.get(target.id);
      trace.hits.set(target.id, { focused: (seen?.focused ?? false) || near });
    }
  }
  return trace;
}
