import { blendMaskedPixel } from './pixel-blending.js';
import type { DirtyRegion } from './dirty-region.js';

export type SmudgePoint = { x: number; y: number };
export type SmudgeSettings = { size: number; strength: number; feather: number };
type Patch = { data: Uint8ClampedArray; width: number; height: number };
export type SmudgeMask = { getImageData(x: number, y: number, w: number, h: number): Patch };
export type SmudgeRaster<P extends Patch> = {
  canvas: { width: number; height: number };
  getImageData(x: number, y: number, w: number, h: number): P;
  putImageData(patch: P, x: number, y: number): void;
};

function footprint(dx: number, dy: number, size: number, feather: number) {
  const outer = size / 2 + 0.5;
  const inner = Math.max(0, (size / 2) * (1 - feather) - 0.5);
  const t = Math.max(0, Math.min(1, (outer - Math.hypot(dx, dy)) / (outer - inner)));
  return t * t * (3 - 2 * t);
}

export function createSmudgeDab<P extends Patch>(
  raster: SmudgeRaster<P>,
  start: SmudgePoint,
  settings: SmudgeSettings,
  mask?: SmudgeMask,
) {
  const { size, strength, feather } = settings;
  const radius = Math.ceil(size / 2 + 0.5);
  const side = radius * 2 + 1;
  let pickup = new Uint8ClampedArray(side * side * 4);
  let center = { x: Math.floor(start.x + 1e-9), y: Math.floor(start.y + 1e-9) };
  const weights = Float64Array.from({ length: side * side }, (_, i) =>
    footprint((i % side) - radius, Math.floor(i / side) - radius, size, feather),
  );

  function visit(point: SmudgePoint, initial: boolean): DirtyRegion | null {
    if (!strength) return null;
    const cx = Math.floor(point.x + 1e-9);
    const cy = Math.floor(point.y + 1e-9);
    if (!initial && cx === center.x && cy === center.y) return null;
    // The strength belongs to an eighth of the brush. A shorter step lays down and
    // loses its share, so the trail doesn't depend on how many dabs it takes.
    const share = Math.min(1, Math.hypot(cx - center.x, cy - center.y) / (size / 8));
    const deposit = 1 - (1 - strength) ** share;
    const keep = strength ** share;
    center = { x: cx, y: cy };
    const left = cx - radius;
    const top = cy - radius;
    const x = Math.max(0, left);
    const y = Math.max(0, top);
    const w = Math.min(raster.canvas.width, cx + radius + 1) - x;
    const h = Math.min(raster.canvas.height, cy + radius + 1) - y;
    if (w <= 0 || h <= 0) return null;
    const patch = raster.getImageData(x, y, w, h);
    const selection = mask?.getImageData(x, y, w, h).data;
    const next = pickup.slice();
    let changed = false;
    for (let row = 0; row < h; row++) {
      for (let col = 0; col < w; col++) {
        const i = (row * w + col) * 4;
        const cell = (y + row - top) * side + x + col - left;
        const k = cell * 4;
        const weight = weights[cell];
        if (!weight) continue;
        if (initial) {
          next.set(patch.data.subarray(i, i + 4), k);
          continue;
        }
        // Both mixes read the original destination and carried pigment, not a
        // pixel already changed by this dab. Interpolation respects alpha.
        blendMaskedPixel(next, k, patch.data, i, weight * (1 - keep));
        const coverage = weight * (selection ? selection[i + 3] / 255 : 1);
        if (!coverage) continue;
        const r = patch.data[i];
        const g = patch.data[i + 1];
        const b = patch.data[i + 2];
        const a = patch.data[i + 3];
        blendMaskedPixel(patch.data, i, pickup, k, coverage * deposit);
        if (r !== patch.data[i] || g !== patch.data[i + 1] || b !== patch.data[i + 2] || a !== patch.data[i + 3])
          changed = true;
      }
    }
    pickup = next;
    if (!changed) return null;
    raster.putImageData(patch, x, y);
    return { x, y, w, h };
  }

  visit(start, true);
  return (point: SmudgePoint) => visit(point, false);
}
