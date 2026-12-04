import type { DirtyRegion } from './dirty-region.js';
import type { AffineMatrix } from './raster-transform-source.js';

// Draw from the immutable gesture source. For translation, only sample the
// original object footprint, with transparent padding for interpolation.
export function drawRasterTransform(
  ctx: CanvasRenderingContext2D,
  source: HTMLCanvasElement,
  matrix: AffineMatrix,
  region: DirtyRegion | null | undefined,
  footprint: DirtyRegion | null | undefined,
) {
  ctx.save();
  try {
    ctx.resetTransform();
    if (region) ctx.clearRect(region.x, region.y, region.w, region.h);
    else ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.transform(...matrix);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    const crop = region && footprint && sourceCrop(footprint, source.width, source.height);
    if (crop) {
      const { x, y, w, h } = crop;
      ctx.drawImage(source, x, y, w, h, x, y, w, h);
    } else ctx.drawImage(source, 0, 0);
  } finally {
    ctx.restore();
  }
}

export function sourceCrop(bounds: DirtyRegion, width: number, height: number) {
  const x = Math.max(0, Math.floor(bounds.x) - 2);
  const y = Math.max(0, Math.floor(bounds.y) - 2);
  const w = Math.min(width, Math.ceil(bounds.x + bounds.w) + 2) - x;
  const h = Math.min(height, Math.ceil(bounds.y + bounds.h) + 2) - y;
  return w > 0 && h > 0 ? { x, y, w, h } : null;
}
