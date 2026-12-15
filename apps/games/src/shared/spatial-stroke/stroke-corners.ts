import { add, cross, dot, length, scale, sub, unit, type V3 } from '../machine-tunnel-frame.ts';
import { STROKE_EPSILON, STROKE_SAGITTA, type PathSample } from './stroke-types.ts';

export type Corner = { angle: number; trim: number; steps: number; towards: V3 };

/** Unit incoming/outgoing tangents define a circular fillet in their own plane. */
export function cornerOf(incoming: V3, outgoing: V3, radius: number): Corner | undefined {
  const cosine = Math.max(-1, Math.min(1, dot(incoming, outgoing)));
  const angle = Math.atan2(length(cross(incoming, outgoing)), cosine);
  if (Math.PI - angle <= STROKE_EPSILON) return undefined;
  if (angle <= STROKE_EPSILON) return { angle: 0, trim: 0, steps: 0, towards: [0, 0, 0] };
  const maxAngle = Math.min(Math.PI / 8, 4 * Math.asin(Math.sqrt(Math.min(1, STROKE_SAGITTA / (2 * radius)))));
  // An even number includes the node's station at the middle of the arc.
  const steps = 2 * Math.ceil(angle / maxAngle / 2);
  return {
    angle,
    trim: radius * Math.tan(angle / 2),
    steps,
    towards: unit(sub(outgoing, scale(incoming, cosine))),
  };
}

export function arcSample(
  start: V3,
  incoming: V3,
  corner: Corner,
  radius: number,
  distance: number,
  step: number,
): PathSample {
  const angle = (corner.angle * step) / corner.steps;
  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  const point = add(start, add(scale(incoming, radius * sine), scale(corner.towards, radius * (1 - cosine))));
  const tangent = add(scale(incoming, cosine), scale(corner.towards, sine));
  return { point, tangent, distance: distance + radius * angle };
}
