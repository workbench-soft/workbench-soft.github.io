import { localInpaint } from './inpaint.js';
import { uniformRepair } from './inpaint-uniform.js';
import { spotHealingDonor } from './spot-healing-donor.js';
import { addSkinTexture } from './spot-healing-texture.js';
import type { DirtyRegion } from './dirty-region.js';
import { retouchFootprint, type RetouchBrush, type RetouchPatch, type RetouchSelection } from './retouch-footprint.js';

type Dab = RetouchBrush & { strength: number };
export const spotHealingHalo = 200;
export function spotHealingContext(size: number) {
  return Math.min(spotHealingHalo, Math.max(16, Math.ceil(size * 2)));
}

// Keep repair inference separate from feather/selection blending: the full
// blemish must be excluded from donor search even with partial brush strength.
export function applySpotHealingDab(patch: RetouchPatch, dab: Dab, selection?: RetouchSelection): DirtyRegion | null {
  const footprint = retouchFootprint(patch, dab, selection, spotHealingHalo);
  if (!footprint || !Number.isFinite(dab.strength) || dab.strength <= 0) return null;
  const { width, height, data } = patch;
  const { left, top, right, bottom, weight } = footprint;
  const strength = Math.min(1, dab.strength);
  const coverage = new Uint8ClampedArray(data.length);
  let holes = 0;
  let opaque = 0;
  let target = false;
  for (let row = top; row < bottom; row++) {
    for (let col = left; col < right; col++) {
      if (!weight(col, row)) continue;
      const p = row * width + col;
      coverage[p * 4 + 3] = 255;
      holes++;
      if (data[p * 4 + 3] && (!selection || selection[p])) target = true;
    }
  }
  if (!target || holes === width * height) return null;
  for (let p = 0; p < width * height; p++) {
    if (!coverage[p * 4 + 3] && data[p * 4 + 3]) opaque++;
  }
  if (!opaque) return null;
  const box = { x: left, y: top, w: right - left, h: bottom - top };
  const repaired =
    uniformRepair(data, coverage) ??
    spotHealingDonor(patch, coverage, box) ??
    // A rejected local donor should not be reconsidered by a looser texture search.
    addSkinTexture(patch, coverage, box, localInpaint(width, height, data, coverage));
  let minX = right,
    minY = bottom,
    maxX = -1,
    maxY = -1;
  for (let row = top; row < bottom; row++) {
    for (let col = left; col < right; col++) {
      const p = row * width + col;
      const i = p * 4;
      if (!coverage[i + 3] || !data[i + 3] || !repaired[i + 3]) continue;
      const selected = selection ? selection[p] / 255 : 1;
      // Retouch color, not the layer silhouette. A nearly transparent donor
      // cannot impose an opaque color or produce a fringe along an alpha edge.
      const amount = weight(col, row) * strength * selected * Math.min(1, repaired[i + 3] / data[i + 3]);
      if (!amount) continue;
      let changed = false;
      for (let channel = 0; channel < 3; channel++) {
        const before = data[i + channel];
        data[i + channel] = before + (repaired[i + channel] - before) * amount;
        if (data[i + channel] !== before) changed = true;
      }
      if (!changed) continue;
      minX = Math.min(minX, col);
      minY = Math.min(minY, row);
      maxX = Math.max(maxX, col);
      maxY = Math.max(maxY, row);
    }
  }
  return maxX < 0 ? null : { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}
