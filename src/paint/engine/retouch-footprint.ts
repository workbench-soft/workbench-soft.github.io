import { clamp, smoothstep } from './color-correction-space.js';

export type RetouchPatch = { width: number; height: number; data: Uint8ClampedArray };
export type RetouchBrush = { x: number; y: number; size: number; feather: number };
export type RetouchSelection = Uint8Array | Uint8ClampedArray;

export function retouchFootprint(patch: RetouchPatch, brush: RetouchBrush, selection?: RetouchSelection, halo = 0) {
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
    weight(col: number, row: number) {
      return 1 - smoothstep(inner, outer, Math.hypot(col + 0.5 - x, row + 0.5 - y));
    },
  };
}
