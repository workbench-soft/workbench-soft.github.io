import { clamp, linearToSrgb8, srgbToLinear } from './color-correction-space.js';
import type { DirtyRegion } from './dirty-region.js';
import { blotchCorrection, edgeCutoff, smoothingScale } from './retouch-smoothing-blotch.js';
import { retouchFootprint, type RetouchBrush, type RetouchPatch, type RetouchSelection } from './retouch-footprint.js';

type Dab = RetouchBrush & { strength: number };
type Pass = { fine: number; blotch: number; shift: Float32Array };

export function smoothingHalo(size: number) {
  return smoothingScale(size).halo;
}

function smoothPixel(patch: RetouchPatch, source: Uint8ClampedArray, x: number, y: number, pass: Pass) {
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
  const r = linearToSrgb8(sr + (red / total - sr) * pass.fine) + pass.shift[0] * pass.blotch;
  const g = linearToSrgb8(sg + (green / total - sg) * pass.fine) + pass.shift[1] * pass.blotch;
  const b = linearToSrgb8(sb + (blue / total - sb) * pass.fine) + pass.shift[2] * pass.blotch;
  data[i] = r;
  data[i + 1] = g;
  data[i + 2] = b;
  return data[i] !== source[i] || data[i + 1] !== source[i + 1] || data[i + 2] !== source[i + 2];
}

// Include the source halo of the brush size where the brush does not touch the image edge.
export function applySmoothingDab(patch: RetouchPatch, dab: Dab, selection?: RetouchSelection): DirtyRegion | null {
  const scale = smoothingScale(dab.size);
  const footprint = retouchFootprint(patch, dab, selection, scale.halo);
  if (!footprint || !Number.isFinite(dab.strength) || dab.strength <= 0) return null;
  const strength = clamp(dab.strength, 0, 1);
  const { left, top, right, bottom } = footprint;
  const source = patch.data.slice();
  // A canvas patch keeps its size on the prototype, so a spread copy would lose it.
  const original = { width: patch.width, height: patch.height, data: source };
  const correct = scale.blotch ? blotchCorrection(original, dab.size) : null;
  const shift = new Float32Array(3);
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
      if (!amount) continue;
      correct?.(col, row, shift);
      // A large brush is for blotches, so it leaves most of the pores to a small one.
      const pass = { fine: amount * (1 - 0.75 * scale.blotch), blotch: amount * scale.blotch, shift };
      if (!smoothPixel(patch, source, col, row, pass)) continue;
      minX = Math.min(minX, col);
      minY = Math.min(minY, row);
      maxX = Math.max(maxX, col);
      maxY = Math.max(maxY, row);
    }
  }
  return maxX < 0 ? null : { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}
