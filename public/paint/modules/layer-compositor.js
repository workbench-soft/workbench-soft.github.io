// Generated from src/paint/engine/layer-compositor.ts. Do not edit directly.
import { drawCheckedBlend } from './soft-light.js';
export function renderLayersToCanvas(displayCtx, image, layers, region = null, draw) {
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
      if (item.blend === 'soft-light' || item.blend === 'color-burn') {
        const { x, y, w, h } = region ?? { x: 0, y: 0, w: image.width, h: image.height };
        if (!w || !h || drawCheckedBlend(displayCtx, item.canvas, x, y, w, h)) continue;
      }
      displayCtx.drawImage(item.canvas, 0, 0);
    }
  } finally {
    displayCtx.restore();
  }
}
