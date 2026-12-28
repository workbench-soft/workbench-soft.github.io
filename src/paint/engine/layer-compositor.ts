import { drawCheckedBlend } from './soft-light.js';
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
    const { x, y, w, h } = region ?? { x: 0, y: 0, w: image.width, h: image.height };
    if (region) {
      displayCtx.beginPath();
      displayCtx.rect(x, y, w, h);
      displayCtx.clip();
    }
    displayCtx.clearRect(x, y, w, h);
    for (const item of layers) {
      if (!item.visible) continue;
      displayCtx.globalAlpha = item.opacity;
      displayCtx.globalCompositeOperation = item.blend;
      if (draw?.(item)) continue;
      if (drawCheckedBlend(displayCtx, item.canvas, x, y, w, h)) continue;
      // The clip bounds the work. Browsers round a cropped source differently from a full redraw.
      displayCtx.drawImage(item.canvas, 0, 0);
    }
  } finally {
    displayCtx.restore();
  }
}
