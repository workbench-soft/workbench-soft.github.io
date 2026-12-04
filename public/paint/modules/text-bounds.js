// Generated from src/paint/engine/text-bounds.ts. Do not edit directly.
import { transformedBounds } from './raster-transform-source.js';
import { unionRegion } from './dirty-region.js';
import { createRasterSurface } from './raster-surface.js';

export function textFont(metadata) {
  return (metadata.italic ? 'italic ' : '') + (metadata.bold ? 'bold ' : '') + metadata.size + 'px ' + metadata.font;
}

// Editable text is vector metadata, not the clipped raster on the document canvas.
export function measureTextBounds(ctx, metadata) {
  ctx.save();
  try {
    ctx.font = textFont(metadata);
    ctx.textBaseline = 'top';
    const matrix = [...(metadata.matrix || [metadata.sx, 0, 0, metadata.sy]), metadata.x, metadata.y];
    let bounds = null;
    for (const [index, line] of metadata.value.split('\n').entries()) {
      if (!line.trim()) continue;
      const metrics = ctx.measureText(line);
      const x = -metrics.actualBoundingBoxLeft;
      const y = index * metadata.size * 1.2 - metrics.actualBoundingBoxAscent;
      const w = metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight;
      const h = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
      if (w > 0 && h > 0) bounds = unionRegion(bounds, transformedBounds({ x, y, w, h }, matrix));
    }
    return bounds;
  } finally {
    ctx.restore();
  }
}

export function createTextBoundsCache() {
  const records = new WeakMap();
  return {
    remember(canvas, metadata) {
      if (records.has(canvas)) return;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas 2D context is unavailable.');
      records.set(canvas, measureTextBounds(context, metadata));
    },
    get(canvas) {
      return records.get(canvas);
    },
  };
}

export function renderTextRaster(makeCanvas, width, height, metadata) {
  const { canvas, context: c } = createRasterSurface(makeCanvas, width, height);
  c.translate(metadata.x, metadata.y);
  if (metadata.matrix) c.transform(...metadata.matrix, 0, 0);
  else c.scale(metadata.sx, metadata.sy);
  c.font = textFont(metadata);
  c.fillStyle = metadata.color;
  c.textBaseline = 'top';
  metadata.value.split('\n').forEach((line, i) => c.fillText(line, 0, i * metadata.size * 1.2));
  return canvas;
}
