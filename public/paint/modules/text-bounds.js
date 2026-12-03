import { transformedBounds } from './raster-transform-source.js';
import { unionRegion } from './dirty-region.js';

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
      if (!records.has(canvas)) records.set(canvas, measureTextBounds(canvas.getContext('2d'), metadata));
    },
    get(canvas) {
      return records.get(canvas);
    },
  };
}
