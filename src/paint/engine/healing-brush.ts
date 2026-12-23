import type { DirtyRegion } from './dirty-region.js';
import { fitHealingTone, type ToneSample } from './healing-tone.js';
import { retouchFootprint, type RetouchBrush, type RetouchPatch, type RetouchSelection } from './retouch-footprint.js';

export type HealingDab = RetouchBrush & { strength: number };
export const healingBrushHalo = 8;

export function applyHealingBrushDab(
  patch: RetouchPatch,
  donor: RetouchPatch,
  dab: HealingDab,
  selection?: RetouchSelection,
  original: RetouchPatch = patch,
): DirtyRegion | null {
  const footprint = retouchFootprint(patch, dab, selection, healingBrushHalo);
  if (!footprint || !Number.isFinite(dab.strength) || dab.strength <= 0) return null;
  const { width, height, data } = patch;
  for (const item of [donor, original])
    if (item.width !== width || item.height !== height || item.data.length !== data.length)
      throw new RangeError('Invalid healing source patch.');
  const { left, top, right, bottom, weight } = footprint;
  const strength = Math.min(1, dab.strength);
  const scale = Math.max(1, Math.min(200, dab.size) / 2);
  const outer = Math.min(200, dab.size) / 2 + 0.5;
  const ring = Math.max(2, Math.min(healingBrushHalo, Math.ceil(dab.size / 8)));
  const samples: ToneSample[] = [];
  const source = donor.data;
  // Pixels this stroke already healed would feed their tone into the next dab.
  const base = original.data;
  for (let y = Math.max(0, top - ring); y < Math.min(height, bottom + ring); y++) {
    for (let x = Math.max(0, left - ring); x < Math.min(width, right + ring); x++) {
      const dx = x + 0.5 - dab.x;
      const dy = y + 0.5 - dab.y;
      const distance = Math.hypot(dx, dy);
      if (distance < outer || distance > outer + ring) continue;
      const i = (y * width + x) * 4;
      const alpha = Math.min(base[i + 3], source[i + 3]);
      if (!alpha) continue;
      samples.push({
        x: dx / scale,
        y: dy / scale,
        delta: [base[i] - source[i], base[i + 1] - source[i + 1], base[i + 2] - source[i + 2]],
        weight: alpha / 255,
      });
    }
  }
  const tone = fitHealingTone(samples);
  if (!tone) return null;
  let minX = right,
    minY = bottom,
    maxX = -1,
    maxY = -1;
  for (let y = top; y < bottom; y++) {
    for (let x = left; x < right; x++) {
      const p = y * width + x;
      const i = p * 4;
      if (!data[i + 3] || !source[i + 3]) continue;
      const selected = selection ? selection[p] / 255 : 1;
      const amount = weight(x, y) * strength * selected * Math.min(1, source[i + 3] / data[i + 3]);
      if (!amount) continue;
      let changed = false;
      for (let k = 0; k < 3; k++) {
        const original = data[i + k];
        const corrected = source[i + k] + tone((x + 0.5 - dab.x) / scale, (y + 0.5 - dab.y) / scale, k);
        const value = Math.max(0, Math.min(255, corrected));
        data[i + k] = original + (value - original) * amount;
        if (data[i + k] !== original) changed = true;
      }
      if (!changed) continue;
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
  }
  return maxX < 0 ? null : { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}
