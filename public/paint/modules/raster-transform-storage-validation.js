// Generated from src/paint/engine/raster-transform-storage-validation.ts. Do not edit directly.
import { validRasterSize, standardRasterPixels } from './raster-limits.js';
export function validateRasterSource(source, width, height, recovery, maxPixels = standardRasterPixels) {
  if (source === undefined) return;
  const b = source?.bounds;
  const sw = source?.width === undefined ? width : source.width;
  const sh = source?.height === undefined ? height : source.height;
  const m = source?.matrix;
  const png = source?.png;
  if (
    !b ||
    !validRasterSize(sw, sh, maxPixels) ||
    (source.width === undefined) !== (source.height === undefined) ||
    ![b.x, b.y, b.w, b.h].every(Number.isFinite) ||
    b.x < 0 ||
    b.y < 0 ||
    b.w <= 0 ||
    b.h <= 0 ||
    b.x + b.w > sw ||
    b.y + b.h > sh ||
    !Array.isArray(m) ||
    m.length !== 6 ||
    !m.every((v) => Number.isFinite(v) && Math.abs(v) <= 1e8) ||
    (recovery
      ? !(png instanceof Blob) || png.type !== 'image/png'
      : typeof png !== 'string' || !png.startsWith('data:image/png;base64,'))
  )
    throw Error('Invalid original raster transform.');
}
