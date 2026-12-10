import type { Rotation, Vector } from '@dimforge/rapier3d-deterministic-compat';
import { rotate } from './spatial-pose.ts';

/** A box turned by `q`, as the spatial editor and the server judge placements. */
export type OrientedBox = { center: Vector; half: Vector; q: Rotation };

type V = [number, number, number];
const UNIT: V[] = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const arr = (v: Vector): V => [v.x, v.y, v.z];

function axesOf(box: OrientedBox): V[] {
  return UNIT.map(([x, y, z]) => arr(rotate(box.q, { x, y, z })));
}

/** Half the length of the box's shadow on a unit axis. */
function reach(box: OrientedBox, axes: V[], on: V) {
  const half = arr(box.half);
  return axes.reduce((sum, axis, i) => sum + half[i] * Math.abs(dot(axis, on)), 0);
}

/**
 * True when the boxes overlap deeper than `touch` on every separating axis test,
 * so a part resting on a floor or a ramp still counts as free.
 */
export function boxesOverlap(a: OrientedBox, b: OrientedBox, touch: number): boolean {
  const [axesA, axesB] = [axesOf(a), axesOf(b)];
  const gap: V = [b.center.x - a.center.x, b.center.y - a.center.y, b.center.z - a.center.z];
  const tests = [...axesA, ...axesB, ...axesA.flatMap((u) => axesB.map((w) => cross(u, w)))];
  for (const raw of tests) {
    const length = Math.hypot(...raw);
    if (length < 1e-6) continue;
    const on: V = [raw[0] / length, raw[1] / length, raw[2] / length];
    if (Math.abs(dot(gap, on)) >= reach(a, axesA, on) + reach(b, axesB, on) - touch) return false;
  }
  return true;
}
