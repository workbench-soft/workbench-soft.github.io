const anchors = (start, size) => [start, start + size / 2, start + size];

import { equalGap } from './equal-gap.js';

/** @param {{ x: number[], y: number[] }} [manual] */
export function snapTargets(width, height, margin, objects, manual = { x: [], y: [] }) {
  const axis = (size, key, length) => {
    const inset = Math.min(Math.max(0, margin), size / 2);
    const values = [...anchors(0, size), inset, size - inset, ...manual[key]];
    for (const object of objects) values.push(...anchors(object[key], object[length]));
    return [...new Set(values)];
  };
  return { x: axis(width, 'x', 'w'), y: axis(height, 'y', 'h'), objects };
}

function nearest(values, targets, tolerance, previous) {
  if (previous && previous.index < values.length) {
    const delta = previous.target - values[previous.index];
    if (Math.abs(delta) <= tolerance * 1.5) return { ...previous, delta };
  }
  let best = null;
  for (let index = 0; index < values.length; index++) {
    for (const target of targets) {
      const delta = target - values[index];
      if (Math.abs(delta) <= tolerance && (!best || Math.abs(delta) < Math.abs(best.delta)))
        best = { index, target, delta };
    }
  }
  return best;
}

export function snapBounds(bounds, targets, zoom, handle = -1, previous = {}) {
  const result = { ...bounds };
  /** @type {{ x?: { index: number, target: number, delta: number, gap?: number }, y?: { index: number, target: number, delta: number, gap?: number } }} */
  const guides = {};
  if (!targets || !(zoom > 0)) return { bounds: result, guides };
  for (const [axis, length, leading] of [
    ['x', 'w', handle % 2 === 0],
    ['y', 'h', handle < 2],
  ]) {
    const values = handle < 0 ? anchors(bounds[axis], bounds[length]) : [bounds[axis] + (leading ? 0 : bounds[length])];
    const prior = previous[axis]?.gap === undefined ? previous[axis] : undefined;
    let hit = nearest(values, targets[axis], 6 / zoom, prior);
    const gap = handle < 0 ? equalGap(bounds, targets.objects, axis, 6 / zoom) : null;
    if (gap && (!hit || Math.abs(gap.delta) < Math.abs(hit.delta))) hit = gap;
    if (!hit) continue;
    if (handle < 0) result[axis] += hit.delta;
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
