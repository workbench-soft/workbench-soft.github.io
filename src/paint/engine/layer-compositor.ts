import type { DirtyRegion } from './dirty-region';

type RenderLayer = { visible: boolean; opacity: number; blend: GlobalCompositeOperation; canvas: CanvasImageSource };

export function renderLayersToCanvas(
  displayCtx: CanvasRenderingContext2D,
  image: { width: number; height: number },
  layers: readonly RenderLayer[],
  region: DirtyRegion | null = null,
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
      if (region) {
        const { x, y, w, h } = region;
        displayCtx.drawImage(item.canvas, x, y, w, h, x, y, w, h);
      } else displayCtx.drawImage(item.canvas, 0, 0);
    }
  } finally {
    displayCtx.restore();
  }
}
