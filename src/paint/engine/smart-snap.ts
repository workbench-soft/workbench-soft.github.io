const anchors = (start: number, size: number) => [start, start + size / 2, start + size];

import { equalGap } from './equal-gap.js';

type Bounds = { x: number; y: number; w: number; h: number };
type Axis = 'x' | 'y';
type SnapHit = { index: number; target: number; delta: number; gap?: number };
type SnapGuides = { x?: SnapHit; y?: SnapHit };
type SnapTargets = { x: number[]; y: number[]; objects: Bounds[] };

export function snapTargets(
  width: number,
  height: number,
  margin: number,
  objects: Bounds[],
  manual: { x: number[]; y: number[] } = { x: [], y: [] },
) {
  const axis = (size: number, key: Axis, length: 'w' | 'h') => {
    const inset = Math.min(Math.max(0, margin), size / 2);
    const values = [...anchors(0, size), inset, size - inset, ...manual[key]];
    for (const object of objects) values.push(...anchors(object[key], object[length]));
    return [...new Set(values)];
  };
  return { x: axis(width, 'x', 'w'), y: axis(height, 'y', 'h'), objects };
}

function nearest(values: number[], targets: number[], tolerance: number, previous?: SnapHit): SnapHit | null {
  if (previous && previous.index < values.length) {
    const delta = previous.target - values[previous.index];
    if (Math.abs(delta) <= tolerance * 1.5) return { ...previous, delta };
  }
  let best: SnapHit | null = null;
  for (let index = 0; index < values.length; index++) {
    for (const target of targets) {
      const delta = target - values[index];
      if (Math.abs(delta) <= tolerance && (!best || Math.abs(delta) < Math.abs(best.delta)))
        best = { index, target, delta };
    }
  }
  return best;
}

export function snapBounds(
  bounds: Bounds,
  targets: SnapTargets | null | undefined,
  zoom: number,
  handle = -1,
  previous: SnapGuides = {},
) {
  const result = { ...bounds };
  const guides: SnapGuides = {};
  if (!targets || !(zoom > 0)) return { bounds: result, guides };
  for (const [axis, length, leading] of [
    ['x', 'w', handle % 2 === 0],
    ['y', 'h', handle < 2],
  ] as const) {
    const values = handle < 0 ? anchors(bounds[axis], bounds[length]) : [bounds[axis] + (leading ? 0 : bounds[length])];
    const prior = previous[axis]?.gap === undefined ? previous[axis] : undefined;
    let hit = nearest(values, targets[axis], 6 / zoom, prior);
    const gap = handle < 0 ? equalGap(bounds, targets.objects, axis, 6 / zoom) : null;
    if (gap && (!hit || Math.abs(gap.delta) < Math.abs(hit.delta))) hit = gap;
    if (!hit) continue;
    // A centre guide puts an odd-sized object on a half pixel and resamples its
    // edges; moves keep whole pixels and settle the tie toward the pointer.
    if (handle < 0) result[axis] += Math.trunc(hit.delta);
    else {
      const size = bounds[length] + (leading ? -hit.delta : hit.delta);
      if (size < 1) continue;
      result[length] = size;
      if (leading) result[axis] += hit.delta;
    }
    guides[axis] = hit;
  }
  return { bounds: result, guides };
}
