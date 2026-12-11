import { MAX_VIEW_SCALE, MIN_VIEW_SCALE } from '../viewport-fit.ts';
import { clampPitch } from './view-store.ts';

export type Finger = { x: number; y: number };
export type Pair = readonly [Finger, Finger];
export type Orbit = { yaw: number; pitch: number; scale: number };

/** Radians the camera turns for each pixel the two fingers drift together. */
export const ORBIT_PER_PIXEL = 0.006;

const mid = ([a, b]: Pair) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const spread = ([a, b]: Pair) => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * Two fingers on a spatial mission: the midpoint's drift orbits the camera and the change in spread
 * zooms. One finger stays with the part drag, as in planar missions.
 */
export function twoFingerOrbit(view: Orbit, before: Pair, after: Pair): Orbit {
  const [from, to] = [mid(before), mid(after)];
  const ratio = spread(before) > 0 ? spread(after) / spread(before) : 1;
  return {
    yaw: view.yaw - (to.x - from.x) * ORBIT_PER_PIXEL,
    pitch: clampPitch(view.pitch + (to.y - from.y) * ORBIT_PER_PIXEL),
    scale: Math.max(MIN_VIEW_SCALE, Math.min(MAX_VIEW_SCALE, view.scale * ratio)),
  };
}
