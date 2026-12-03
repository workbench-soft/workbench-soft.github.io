import { strokeRegion } from './dirty-region.js';
import type { DirtyRegion } from './dirty-region.js';

type Point = { x: number; y: number };
type CloneSettings = { width: number; feather: number; offset: Point };

// Sample the immutable source at a fixed offset and accumulate maximum coverage.
// Repeated overlapping samples must not build up opacity or resample the artwork.
export function createCloneStamp(dab: HTMLCanvasElement, snapshot: CanvasImageSource, lc: CanvasRenderingContext2D) {
  function cloneSegment(a: Point, b: Point, g: CloneSettings) {
    const { x, y, w, h } = strokeRegion(a, b, g.width, lc.canvas.width, lc.canvas.height);
    if (!w || !h) return;
    if (dab.width !== w || dab.height !== h) {
      dab.width = w;
      dab.height = h;
    }
    const dc = dab.getContext('2d', { willReadFrequently: true });
    if (!dc) throw new Error('Canvas 2D context is unavailable.');
    dc.clearRect(0, 0, w, h);
    // Crop the source before drawing so a small brush does not submit the entire document.
    // drawImage clips out-of-range source coordinates proportionally, preserving transparent edges.
    dc.drawImage(snapshot, x + g.offset.x, y + g.offset.y, w, h, 0, 0, w, h);
    const source = dc.getImageData(0, 0, w, h).data;
    const patch = lc.getImageData(x, y, w, h);
    if (applyCloneCoverage(patch.data, source, { x, y, w, h }, a, b, g.width, g.feather)) {
      lc.putImageData(patch, x, y);
    }
  }

  function cloneDab(p: Point, g: CloneSettings) {
    cloneSegment(p, p, g);
  }

  function cloneLine(a: Point, b: Point, g: CloneSettings) {
    const distance = Math.hypot(b.x - a.x, b.y - a.y);
    const steps = Math.max(1, Math.ceil(distance / Math.max(32, g.width)));
    let from = a;
    for (let i = 1; i <= steps; i++) {
      const to = { x: a.x + ((b.x - a.x) * i) / steps, y: a.y + ((b.y - a.y) * i) / steps };
      cloneSegment(from, to, g);
      from = to;
    }
  }
  return { cloneDab, cloneLine };
}

export function applyCloneCoverage(
  target: Uint8ClampedArray,
  source: Uint8ClampedArray,
  region: DirtyRegion,
  a: Point,
  b: Point,
  width: number,
  feather: number,
) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lengthSquared = dx * dx + dy * dy;
  const outer = width / 2 + 0.5;
  const inner = Math.max(0, (width / 2) * (1 - feather) - 0.5);
  const outerSquared = outer * outer;
  const innerSquared = inner * inner;
  let changed = false;
  for (let row = 0; row < region.h; row++) {
    for (let col = 0; col < region.w; col++) {
      const i = (row * region.w + col) * 4;
      if (source[i + 3] <= target[i + 3]) continue;
      const px = region.x + col + 0.5 - a.x;
      const py = region.y + row + 0.5 - a.y;
      const t = lengthSquared ? Math.max(0, Math.min(1, (px * dx + py * dy) / lengthSquared)) : 0;
      const ox = px - t * dx;
      const oy = py - t * dy;
      const distanceSquared = ox * ox + oy * oy;
      if (distanceSquared >= outerSquared) continue;
      const coverage = distanceSquared <= innerSquared ? 1 : (outer - Math.sqrt(distanceSquared)) / (outer - inner);
      const alpha = Math.round(source[i + 3] * coverage);
      if (alpha <= target[i + 3]) continue;
      target[i] = source[i];
      target[i + 1] = source[i + 1];
      target[i + 2] = source[i + 2];
      target[i + 3] = alpha;
      changed = true;
    }
  }
  return changed;
}
