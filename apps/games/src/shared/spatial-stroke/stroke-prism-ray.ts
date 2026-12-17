import { dot, type V3 } from '../machine-tunnel-frame.ts';
import type { PrismPlane } from './stroke-prism-overlap.ts';

type Boundary = { distance: number; normal: V3 };
type Interval = { enter: Boundary; exit: Boundary };
const DISTANCE_EPSILON = 1e-7;
const PARALLEL_EPSILON = 1e-12;

/** Clip a line against the outward unit planes of a convex solid. Direction is a unit vector. */
function rayInterval(planes: readonly PrismPlane[], origin: V3, direction: V3): Interval | undefined {
  let enter: Boundary | undefined;
  let exit: Boundary | undefined;
  for (const { normal, offset } of planes) {
    const gap = dot(origin, normal) - offset;
    const speed = dot(direction, normal);
    if (Math.abs(speed) <= PARALLEL_EPSILON) {
      if (gap > DISTANCE_EPSILON) return undefined;
      continue;
    }
    const distance = -gap / speed;
    if (!Number.isFinite(distance)) return undefined;
    if (speed < 0 && (!enter || distance > enter.distance)) enter = { distance, normal };
    if (speed > 0 && (!exit || distance < exit.distance)) exit = { distance, normal };
    if (enter && exit && enter.distance > exit.distance + DISTANCE_EPSILON) return undefined;
  }
  return enter && exit ? { enter, exit } : undefined;
}

function forwardBoundary({ enter, exit }: Interval): Boundary | undefined {
  if (exit.distance < -DISTANCE_EPSILON) return undefined;
  const boundary = enter.distance >= -DISTANCE_EPSILON ? enter : exit;
  return { ...boundary, distance: Math.max(0, boundary.distance) };
}

/** First exterior hit of the union; adjacent convex arc sectors do not expose internal seams. */
export function firstPrismBoundary(
  solids: readonly (readonly PrismPlane[])[],
  origin: V3,
  direction: V3,
): Boundary | undefined {
  const intervals = solids
    .map((planes) => rayInterval(planes, origin, direction))
    .filter((interval): interval is Interval => interval !== undefined)
    .toSorted((a, b) => a.enter.distance - b.enter.distance);
  let merged: Interval | undefined;
  for (const interval of intervals) {
    if (merged && interval.enter.distance <= merged.exit.distance + DISTANCE_EPSILON) {
      if (interval.exit.distance > merged.exit.distance) merged = { enter: merged.enter, exit: interval.exit };
      continue;
    }
    const hit = merged && forwardBoundary(merged);
    if (hit) return hit;
    merged = interval;
  }
  return merged && forwardBoundary(merged);
}
