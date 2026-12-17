// Generated from src/paint/engine/retouch-footprint.ts. Do not edit directly.
import { clamp, smoothstep } from './color-correction-space.js';
export function retouchFootprint(patch, brush, selection, halo = 0) {
  const { width, height, data } = patch;
  const { x, y, size, feather } = brush;
  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width < 1 ||
    height < 1 ||
    width > 202 + halo * 2 ||
    height > 202 + halo * 2 ||
    data.length !== width * height * 4 ||
    (selection && selection.length !== width * height)
  )
    throw new RangeError('Invalid retouch brush patch.');
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(size) || !Number.isFinite(feather) || size <= 0)
    return null;
  const radius = Math.min(200, size) / 2;
  const inner = Math.max(0, radius * (1 - clamp(feather, 0, 1)) - 0.5);
  const outer = radius + 0.5;
  const left = Math.max(0, Math.floor(x - outer));
  const top = Math.max(0, Math.floor(y - outer));
  const right = Math.min(width, Math.ceil(x + outer));
  const bottom = Math.min(height, Math.ceil(y + outer));
  if (left >= right || top >= bottom) return null;
  return {
    left,
    top,
    right,
    bottom,
    weight(col, row) {
      return 1 - smoothstep(inner, outer, Math.hypot(col + 0.5 - x, row + 0.5 - y));
    },
  };
}
