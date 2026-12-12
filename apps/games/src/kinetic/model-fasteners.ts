import { PARTS, type Kind } from '../shared/machine.ts';
import { familyOf } from './gpu-model-family.ts';

type Anchor = [number, number];
const anchors = new Map<Kind, readonly Anchor[]>();

/** Two fastener points 9 px in from the ends, in model-local coordinates (y up). */
export function endPoints(length: number, axis: 'x' | 'y'): Anchor[] {
  const end = length / 2 - 9;
  return axis === 'x'
    ? [
        [-end, 0],
        [end, 0],
      ]
    : [
        [0, end],
        [0, -end],
      ];
}

function anchorsFor(kind: Kind): readonly Anchor[] {
  const { w, h } = PARTS[kind];
  switch (familyOf(kind)) {
    case 'track':
      return h >= 10 ? endPoints(w, 'x') : [];
    case 'wall':
      return w >= 10 ? endPoints(h, 'y') : [];
    case 'circuit':
      return w >= 30 && h >= 20
        ? [
            [-w / 2 + 6, -h / 2 + 6],
            [w / 2 - 6, -h / 2 + 6],
          ]
        : [];
    default:
      return [];
  }
}

/** Shared nominal bolt/post positions, scaled by each renderer with the body. */
export function modelFasteners(kind: Kind): readonly Anchor[] {
  let points = anchors.get(kind);
  if (!points) {
    points = anchorsFor(kind);
    anchors.set(kind, points);
  }
  return points;
}
