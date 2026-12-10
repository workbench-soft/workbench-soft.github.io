// Generated from src/paint/engine/layer-compositor.ts. Do not edit directly.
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
      if (region && !navigator.vendor?.startsWith('Apple')) {
        const { x, y, w, h } = region;
        displayCtx.drawImage(item.canvas, x, y, w, h, x, y, w, h);
      } else displayCtx.drawImage(item.canvas, 0, 0);
    }
  } finally {
    displayCtx.restore();
  }
}
