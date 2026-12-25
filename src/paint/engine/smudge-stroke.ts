import { unionRegion, type DirtyRegion } from './dirty-region.js';
import {
  createSmudgeDab,
  type SmudgeMask,
  type SmudgePoint,
  type SmudgeRaster,
  type SmudgeSettings,
} from './smudge-dab.js';

type Patch = { data: Uint8ClampedArray; width: number; height: number };
const clamp = (value: number, min: number, max: number, fallback: number) =>
  Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;

// Distance-based sampling carries unused path length across pointer events.
// A stationary press or repeated event never applies an extra dab.
export function createSmudgeStroke<P extends Patch>(
  raster: SmudgeRaster<P>,
  start: SmudgePoint,
  settings: SmudgeSettings,
  mask?: SmudgeMask,
) {
  if (!Number.isFinite(start.x) || !Number.isFinite(start.y)) throw new Error('Smudge requires a finite start.');
  const size = clamp(settings.size, 1, 200, 16);
  const strength = clamp(settings.strength, 0, 1, 0.5);
  const feather = clamp(settings.feather, 0, 1, 0.5);
  // Steps of an eighth of the brush print copies of its content along the trail.
  const spacing = Math.max(Math.min(1, Math.max(0.5, size / 8)), size / 32);
  const dab = createSmudgeDab(raster, start, { size, strength, feather }, mask);
  let last = { ...start };
  let remaining = spacing;
  let closed = false;

  function move(point: SmudgePoint): DirtyRegion | null {
    if (closed || !strength || !Number.isFinite(point.x) || !Number.isFinite(point.y)) return null;
    const dx = point.x - last.x;
    const dy = point.y - last.y;
    const length = Math.hypot(dx, dy);
    if (!length || !Number.isFinite(length)) return null;
    let walked = 0;
    let dirty: DirtyRegion | null = null;
    while (length - walked + 1e-9 >= remaining) {
      walked = Math.min(length, walked + remaining);
      const region = dab({ x: last.x + (dx * walked) / length, y: last.y + (dy * walked) / length });
      if (region) dirty = unionRegion(dirty, region);
      remaining = spacing;
    }
    remaining -= length - walked;
    last = { ...point };
    return dirty;
  }

  function finish() {
    if (closed) return null;
    closed = true;
    return dab(last);
  }

  return { move, finish };
}
