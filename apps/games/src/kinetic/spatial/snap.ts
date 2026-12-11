import type { Vec3 } from './types.ts';

type Box = { min: Vec3; max: Vec3 };
export type Port = { id: string; at: Vec3 };

export const snapToGrid = (p: Vec3, step: number): Vec3 =>
  step > 0 ? [snap(p[0], step), snap(p[1], step), snap(p[2], step)] : p;
const snap = (value: number, step: number) => Math.round(value / step) * step || 0;

/** Nearest port within `radius`, so axles, pipes and wires also meet in depth. */
export function snapToPort(p: Vec3, ports: Iterable<Port>, radius: number): { point: Vec3; port?: string } {
  let best: Port | undefined;
  let nearest = radius;
  for (const port of ports) {
    const distance = Math.hypot(port.at[0] - p[0], port.at[1] - p[1], port.at[2] - p[2]);
    if (distance <= nearest) {
      nearest = distance;
      best = port;
    }
  }
  return best ? { point: best.at, port: best.id } : { point: p };
}

/** Overlap of two ranges, widened by `reach`, so faces about to touch still count as neighbours. */
const near = (a: Box, b: Box, axis: number, reach: number) =>
  a.min[axis] <= b.max[axis] + reach && b.min[axis] <= a.max[axis] + reach;

/**
 * Shift that lays a face of `box` flush with a neighbour's face, chosen apart on each axis.
 * A neighbour counts on an axis when the boxes already line up on the other two.
 */
export function snapToFaces(box: Box, others: Iterable<Box>, reach: number): Vec3 {
  const shift: [number, number, number] = [0, 0, 0];
  const best = [reach, reach, reach];
  for (const other of others) {
    for (let axis = 0; axis < 3; axis++) {
      const [u, v] = [(axis + 1) % 3, (axis + 2) % 3];
      if (!near(box, other, u, 0) || !near(box, other, v, 0)) continue;
      for (const gap of [
        other.max[axis] - box.min[axis],
        other.min[axis] - box.max[axis],
        other.min[axis] - box.min[axis],
        other.max[axis] - box.max[axis],
      ]) {
        if (Math.abs(gap) > best[axis]) continue;
        best[axis] = Math.abs(gap);
        shift[axis] = gap;
      }
    }
  }
  return shift;
}
