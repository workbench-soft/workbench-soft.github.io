import { transformedBounds, type AffineMatrix } from './raster-transform-source.js';
import { unionRegion, type DirtyRegion } from './dirty-region.js';
import { createRasterSurface } from './raster-surface.js';

export type TextMetadata = {
  value: string;
  font: string;
  size: number;
  color: string;
  x: number;
  y: number;
  sx: number;
  sy: number;
  matrix?: [number, number, number, number];
  bold?: boolean;
  italic?: boolean;
};

export function textFont(metadata: Pick<TextMetadata, 'font' | 'size' | 'bold' | 'italic'>) {
  return (metadata.italic ? 'italic ' : '') + (metadata.bold ? 'bold ' : '') + metadata.size + 'px ' + metadata.font;
}

// Editable text is vector metadata, not the clipped raster on the document canvas.
export function measureTextBounds(ctx: CanvasRenderingContext2D, metadata: TextMetadata) {
  ctx.save();
  try {
    ctx.font = textFont(metadata);
    ctx.textBaseline = 'top';
    const matrix: AffineMatrix = [...(metadata.matrix || [metadata.sx, 0, 0, metadata.sy]), metadata.x, metadata.y];
    let bounds: DirtyRegion | null = null;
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
  const records = new WeakMap<HTMLCanvasElement, DirtyRegion | null>();
  return {
    remember(canvas: HTMLCanvasElement, metadata: TextMetadata) {
      if (records.has(canvas)) return;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas 2D context is unavailable.');
      records.set(canvas, measureTextBounds(context, metadata));
    },
    get(canvas: HTMLCanvasElement) {
      return records.get(canvas);
    },
  };
}

export function renderTextRaster(
  makeCanvas: () => HTMLCanvasElement,
  width: number,
  height: number,
  metadata: TextMetadata,
) {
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
