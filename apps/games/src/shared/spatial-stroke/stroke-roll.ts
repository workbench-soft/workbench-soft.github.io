import { add, scale, sub, unit } from '../machine-tunnel-frame.ts';
import { STROKE_MAX_SEGMENTS, type PathSample, type SpatialStroke, type StrokePath } from './stroke-types.ts';

export type RolledSample = PathSample & { roll: number };
const TAU = 2 * Math.PI;
const wrap = (a: number) => (((((a % TAU) + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
const MAX_ROLL_STEP = Math.PI / 8;

function interpolateRoll(stroke: SpatialStroke, path: StrokePath, index: number, distance: number): number {
  const a = wrap(stroke.nodes[index].roll);
  const b = wrap(stroke.nodes[index + 1].roll);
  const start = path.nodeDistances[index];
  const end = path.nodeDistances[index + 1];
  return wrap(a + wrap(b - a) * Math.max(0, Math.min(1, (distance - start) / (end - start))));
}

function intermediate(a: RolledSample, b: RolledSample, fraction: number): RolledSample {
  return {
    point: add(a.point, scale(sub(b.point, a.point), fraction)),
    tangent: unit(add(scale(a.tangent, 1 - fraction), scale(b.tangent, fraction))),
    distance: a.distance + (b.distance - a.distance) * fraction,
    roll: wrap(a.roll + wrap(b.roll - a.roll) * fraction),
  };
}

/** Bound twist as well as curvature so the swept profile does not pinch between distant nodes. */
export function rolledSamples(stroke: SpatialStroke, path: StrokePath): RolledSample[] | undefined {
  let index = 0;
  const samples: RolledSample[] = [];
  for (const sample of path.samples) {
    while (index < stroke.nodes.length - 2 && sample.distance > path.nodeDistances[index + 1]) index++;
    const next = { ...sample, roll: interpolateRoll(stroke, path, index, sample.distance) };
    const before = samples.at(-1);
    if (before) {
      const steps = Math.max(1, Math.ceil(Math.abs(wrap(next.roll - before.roll)) / MAX_ROLL_STEP));
      if (samples.length + steps > STROKE_MAX_SEGMENTS + 1) return undefined;
      for (let j = 1; j < steps; j++) samples.push(intermediate(before, next, j / steps));
    }
    samples.push(next);
  }
  return samples;
}
