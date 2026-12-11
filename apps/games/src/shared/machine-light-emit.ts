import type { Part } from './machine.ts';
import { shapedSpec } from './machine-part-shape.ts';
import type { LightProfile } from './machine-light-profile.ts';
import { rotate } from './machine-light-geometry.ts';
import { LAMP_SHADE } from './machine-light-sources.ts';

/** One ray in the part's own frame, before its turn: x along the part, y down the screen. */
export type LocalRay = readonly [ox: number, oy: number, dx: number, dy: number];

const fan = (ox: number, oy: number, dx: number, dy: number, cone: number): LocalRay[] =>
  [-1, 0, 1].map((k) => [ox, oy, ...rotate(dx, dy, k * cone)] as const);

/**
 * Where each ray of a lit source starts and points. The planar tracer turns
 * these by the part's angle, the spatial tracer by its quaternion.
 */
export function localRays(p: Pick<Part, 'kind' | 'size' | 'flip'>, profile: LightProfile): LocalRay[] {
  const spec = shapedSpec(p);
  const side = p.flip ? -1 : 1;
  switch (profile.mode) {
    case 'laser':
      return [[0, 0, side, 0]];
    case 'torch':
      return fan(0, 0, side, 0, profile.cone);
    case 'sun':
      return [-1, 0, 1].map((k) => [(side * k * spec.w) / 3, 0, 0, 1] as const);
    case 'lamp': {
      const [x, y, t] = [side * LAMP_SHADE.x * spec.w, LAMP_SHADE.y * spec.h, LAMP_SHADE.tilt];
      return fan(x, y, side * Math.cos(t), Math.sin(t), profile.cone);
    }
    default:
      return [];
  }
}
