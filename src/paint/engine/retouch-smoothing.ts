import { clamp, linearToSrgb8, srgbToLinear } from './color-correction-space.js';
import type { DirtyRegion } from './dirty-region.js';
import { retouchFootprint, type RetouchBrush, type RetouchPatch, type RetouchSelection } from './retouch-footprint.js';

type Dab = RetouchBrush & { strength: number };
const edgeCutoff = 32;

function smoothPixel(patch: RetouchPatch, source: Uint8ClampedArray, x: number, y: number, amount: number) {
  const { width, height, data } = patch;
  const i = (y * width + x) * 4;
  const sr = srgbToLinear[source[i]];
  const sg = srgbToLinear[source[i + 1]];
  const sb = srgbToLinear[source[i + 2]];
  let total = 2,
    red = sr * total,
    green = sg * total,
    blue = sb * total;
  for (let row = Math.max(0, y - 1); row <= Math.min(height - 1, y + 1); row++) {
    for (let col = Math.max(0, x - 1); col <= Math.min(width - 1, x + 1); col++) {
      const j = (row * width + col) * 4;
      if (j === i || !source[j + 3]) continue;
      const difference = Math.max(
        Math.abs(source[j] - source[i]),
        Math.abs(source[j + 1] - source[i + 1]),
        Math.abs(source[j + 2] - source[i + 2]),
      );
      if (difference >= edgeCutoff) continue;
      const similarity = 1 - difference / edgeCutoff;
      const spatial = row === y || col === x ? 1 : 0.5;
      const weight = similarity * similarity * spatial * (source[j + 3] / 255);
      total += weight;
      red += srgbToLinear[source[j]] * weight;
      green += srgbToLinear[source[j + 1]] * weight;
      blue += srgbToLinear[source[j + 2]] * weight;
    }
  }
  const r = linearToSrgb8(sr + (red / total - sr) * amount);
  const g = linearToSrgb8(sg + (green / total - sg) * amount);
  const b = linearToSrgb8(sb + (blue / total - sb) * amount);
  if (r === source[i] && g === source[i + 1] && b === source[i + 2]) return false;
  data[i] = r;
  data[i + 1] = g;
  data[i + 2] = b;
  return true;
}

// Include a one-pixel source halo where the brush does not touch the image edge.
export function applySmoothingDab(patch: RetouchPatch, dab: Dab, selection?: RetouchSelection): DirtyRegion | null {
  const footprint = retouchFootprint(patch, dab, selection, 1);
  if (!footprint || !Number.isFinite(dab.strength) || dab.strength <= 0) return null;
  const strength = clamp(dab.strength, 0, 1);
  const { left, top, right, bottom } = footprint;
  const source = patch.data.slice();
  let minX = right,
    minY = bottom,
    maxX = -1,
    maxY = -1;
  for (let row = top; row < bottom; row++) {
    for (let col = left; col < right; col++) {
      const pixel = row * patch.width + col;
      if (!source[pixel * 4 + 3]) continue;
      const selected = selection ? selection[pixel] / 255 : 1;
      const amount = selected * strength * footprint.weight(col, row);
      if (!amount || !smoothPixel(patch, source, col, row, amount)) continue;
      minX = Math.min(minX, col);
      minY = Math.min(minY, row);
      maxX = Math.max(maxX, col);
      maxY = Math.max(maxY, row);
    }
  }
  return maxX < 0 ? null : { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}
