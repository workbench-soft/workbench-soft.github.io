import type { DirtyRegion } from './dirty-region.js';
import { applyHealingBrushDab, healingBrushHalo, type HealingDab } from './healing-brush.js';
import { applyRetouchRasterDab } from './retouch-raster-dab.js';
import type { RetouchPatch } from './retouch-footprint.js';
import type { SmudgeMask, SmudgePoint, SmudgeRaster } from './smudge-dab.js';

type Source = Pick<SmudgeRaster<RetouchPatch>, 'canvas' | 'getImageData'>;

// The source must remain the original immutable layer snapshot for the whole
// stroke. Snap the aligned source offset once, not on each pointer sample.
export function applyHealingRasterDab<P extends RetouchPatch>(
  raster: SmudgeRaster<P>,
  source: Source,
  dab: HealingDab,
  offset: SmudgePoint,
  mask?: SmudgeMask,
): DirtyRegion | null {
  if (![offset.x, offset.y, dab.strength].every(Number.isFinite) || dab.strength <= 0) return null;
  const dx = Math.round(offset.x);
  const dy = Math.round(offset.y);
  return applyRetouchRasterDab(
    raster,
    dab,
    healingBrushHalo,
    (patch, local, selection) => {
      const left = Math.round(dab.x - local.x) + dx;
      const top = Math.round(dab.y - local.y) + dy;
      const x = Math.max(0, left);
      const y = Math.max(0, top);
      const w = Math.min(source.canvas.width, left + patch.width) - x;
      const h = Math.min(source.canvas.height, top + patch.height) - y;
      if (w <= 0 || h <= 0) return null;
      const pixels = source.getImageData(x, y, w, h).data;
      const data = new Uint8ClampedArray(patch.data.length);
      for (let row = 0; row < h; row++) {
        const target = ((row + y - top) * patch.width + x - left) * 4;
        data.set(pixels.subarray(row * w * 4, (row + 1) * w * 4), target);
      }
      const donor = { width: patch.width, height: patch.height, data };
      const original = source.getImageData(left - dx, top - dy, patch.width, patch.height);
      return applyHealingBrushDab(patch, donor, local, selection, original);
    },
    mask,
  );
}
