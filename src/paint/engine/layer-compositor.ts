import type { DirtyRegion } from './dirty-region';

type RenderLayer = { visible: boolean; opacity: number; blend: GlobalCompositeOperation; canvas: CanvasImageSource };

export function renderLayersToCanvas<L extends RenderLayer>(
  displayCtx: CanvasRenderingContext2D,
  image: { width: number; height: number },
  layers: readonly L[],
  region: DirtyRegion | null = null,
  draw?: (layer: L) => boolean,
) {
  displayCtx.save();
  try {
    if (region) {
      displayCtx.beginPath();
      displayCtx.rect(region.x, region.y, region.w, region.h);
      displayCtx.clip();
      displayCtx.clearRect(region.x, region.y, region.w, region.h);
    } else displayCtx.clearRect(0, 0, image.width, image.height);
    for (const item of layers) {
      if (!item.visible) continue;
      displayCtx.globalAlpha = item.opacity;
      displayCtx.globalCompositeOperation = item.blend;
      if (draw?.(item)) continue;
      // Keep the dirty destination clip when WebKit needs a whole-source draw for exact pixels.
      if (region && !navigator.vendor?.startsWith('Apple')) {
        const { x, y, w, h } = region;
        displayCtx.drawImage(item.canvas, x, y, w, h, x, y, w, h);
      } else displayCtx.drawImage(item.canvas, 0, 0);
    }
  } finally {
    displayCtx.restore();
  }
}
