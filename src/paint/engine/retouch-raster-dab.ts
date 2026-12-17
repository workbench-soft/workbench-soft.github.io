import type { DirtyRegion } from './dirty-region.js';
import type { RetouchBrush, RetouchPatch, RetouchSelection } from './retouch-footprint.js';
import type { SmudgeMask, SmudgeRaster } from './smudge-dab.js';

type Apply<T extends RetouchBrush> = (patch: RetouchPatch, dab: T, selection?: RetouchSelection) => DirtyRegion | null;

// The same adapter can drive spot healing, smoothing and exposure. Only a
// clipped patch (brush + source halo) is read and the actual change is reported.
export function applyRetouchRasterDab<P extends RetouchPatch, T extends RetouchBrush>(
  raster: SmudgeRaster<P>,
  dab: T,
  halo: number,
  apply: Apply<T>,
  mask?: SmudgeMask,
): DirtyRegion | null {
  if (![dab.x, dab.y, dab.size, dab.feather, halo].every(Number.isFinite) || dab.size <= 0) return null;
  if ('strength' in dab && (typeof dab.strength !== 'number' || !Number.isFinite(dab.strength) || dab.strength <= 0))
    return null;
  const size = Math.min(200, dab.size);
  const pad = size / 2 + 0.5 + Math.max(0, Math.min(200, Math.ceil(halo)));
  const { width, height } = raster.canvas;
  const x = Math.max(0, Math.floor(dab.x - pad));
  const y = Math.max(0, Math.floor(dab.y - pad));
  const w = Math.min(width, Math.ceil(dab.x + pad)) - x;
  const h = Math.min(height, Math.ceil(dab.y + pad)) - y;
  if (w <= 0 || h <= 0) return null;
  const patch = raster.getImageData(x, y, w, h);
  const selection = mask?.getImageData(x, y, w, h).data.filter((_, i) => i % 4 === 3);
  const region = apply(patch, { ...dab, size, x: dab.x - x, y: dab.y - y }, selection);
  if (!region) return null;
  raster.putImageData(patch, x, y);
  return { ...region, x: region.x + x, y: region.y + y };
}
