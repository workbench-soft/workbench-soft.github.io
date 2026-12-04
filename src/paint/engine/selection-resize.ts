import { unionRegion, type DirtyRegion } from './dirty-region.js';

type SelectionResizeGesture = {
  sourceCanvas: HTMLCanvasElement;
  bounds: DirtyRegion;
  target: DirtyRegion;
  pixels: CanvasImageSource;
  stencil: CanvasImageSource;
};

export function resizeDirtyRegion(
  original: DirtyRegion,
  previous: DirtyRegion,
  next: DirtyRegion,
  width: number,
  height: number,
): DirtyRegion {
  const region = unionRegion(unionRegion(original, previous), next);
  const x = Math.max(0, Math.min(width, Math.floor(region.x) - 2));
  const y = Math.max(0, Math.min(height, Math.floor(region.y) - 2));
  const right = Math.max(x, Math.min(width, Math.ceil(region.x + region.w) + 2));
  const bottom = Math.max(y, Math.min(height, Math.ceil(region.y + region.h) + 2));
  return { x, y, w: right - x, h: bottom - y };
}

// The original layer is immutable during the gesture (copy-on-write).
// Rebuild only the dirty rectangle, not a full-canvas ImageData on every move.
export function previewSelectionResize(
  ctx: CanvasRenderingContext2D,
  maskCtx: CanvasRenderingContext2D,
  gesture: SelectionResizeGesture,
  next: DirtyRegion,
): DirtyRegion {
  const { sourceCanvas, bounds, target, pixels, stencil } = gesture;
  const region = resizeDirtyRegion(bounds, target, next, sourceCanvas.width, sourceCanvas.height);
  const { x, y, w, h } = region;
  if (!w || !h) return region;
  ctx.save();
  ctx.resetTransform();
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(x, y, w, h);
  ctx.drawImage(sourceCanvas, x, y, w, h, x, y, w, h);
  // Recombining a feathered cut with source-over cannot reproduce its original alpha.
  const unchanged = next.x === bounds.x && next.y === bounds.y && next.w === bounds.w && next.h === bounds.h;
  if (!unchanged) {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.drawImage(stencil, bounds.x, bounds.y);
    ctx.globalCompositeOperation = 'source-over';
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(pixels, next.x, next.y, next.w, next.h);
  }
  ctx.restore();
  maskCtx.clearRect(x, y, w, h);
  maskCtx.drawImage(stencil, next.x, next.y, next.w, next.h);
  return region;
}
