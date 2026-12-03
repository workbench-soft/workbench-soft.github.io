import { strokeRegion } from './dirty-region.js';

type Point = { x: number; y: number };
type PixelPatch = { data: Uint8ClampedArray; width: number; height: number };
type RasterContext<P extends PixelPatch> = {
  canvas: { width: number; height: number };
  getImageData: (x: number, y: number, width: number, height: number) => P;
  putImageData: (patch: P, x: number, y: number) => void;
};

// Use maximum coverage within a gesture rather than stacking translucent dabs.
// This keeps feather and opacity independent of pointer speed and sample density.
export function paintFeatheredSegment<P extends PixelPatch>(
  ctx: RasterContext<P>,
  a: Point,
  b: Point,
  width: number,
  color: string,
  feather: number,
) {
  const distance = Math.hypot(b.x - a.x, b.y - a.y);
  const steps = Math.max(1, Math.ceil(distance / Math.max(32, width)));
  const rgb = [1, 3, 5].map((offset) => parseInt(color.slice(offset, offset + 2), 16));
  let from = a;
  for (let i = 1; i <= steps; i++) {
    const to = { x: a.x + ((b.x - a.x) * i) / steps, y: a.y + ((b.y - a.y) * i) / steps };
    paintCoverage(ctx, from, to, width, rgb, feather);
    from = to;
  }
}

function paintCoverage<P extends PixelPatch>(
  ctx: RasterContext<P>,
  a: Point,
  b: Point,
  width: number,
  rgb: number[],
  feather: number,
) {
  const { x, y, w, h } = strokeRegion(a, b, width, ctx.canvas.width, ctx.canvas.height);
  if (!w || !h) return;
  const patch = ctx.getImageData(x, y, w, h);
  const { data } = patch;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lengthSquared = dx * dx + dy * dy;
  const radius = width / 2;
  const outer = radius + 0.5;
  const inner = Math.max(0, radius * (1 - feather) - 0.5);
  const outerSquared = outer * outer;
  const innerSquared = inner * inner;
  let changed = false;
  for (let row = 0; row < h; row++) {
    for (let col = 0; col < w; col++) {
      const i = (row * w + col) * 4;
      if (data[i + 3] === 255) continue;
      const px = x + col + 0.5 - a.x;
      const py = y + row + 0.5 - a.y;
      const t = lengthSquared ? Math.max(0, Math.min(1, (px * dx + py * dy) / lengthSquared)) : 0;
      const ox = px - t * dx;
      const oy = py - t * dy;
      const distanceSquared = ox * ox + oy * oy;
      if (distanceSquared >= outerSquared) continue;
      const alpha =
        distanceSquared <= innerSquared
          ? 255
          : Math.round((255 * (outer - Math.sqrt(distanceSquared))) / (outer - inner));
      if (alpha <= data[i + 3]) continue;
      data[i] = rgb[0];
      data[i + 1] = rgb[1];
      data[i + 2] = rgb[2];
      data[i + 3] = alpha;
      changed = true;
    }
  }
  if (changed) ctx.putImageData(patch, x, y);
}
