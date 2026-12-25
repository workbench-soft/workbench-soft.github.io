// Generated from src/paint/engine/smudge-dab.ts. Do not edit directly.
import { blendMaskedPixel } from './pixel-blending.js';
function footprint(dx, dy, size, feather) {
  const outer = size / 2 + 0.5;
  const inner = Math.max(0, (size / 2) * (1 - feather) - 0.5);
  const t = Math.max(0, Math.min(1, (outer - Math.hypot(dx, dy)) / (outer - inner)));
  return t * t * (3 - 2 * t);
}
export function createSmudgeDab(raster, start, settings, mask) {
  const { size, strength, feather } = settings;
  const radius = Math.ceil(size / 2 + 0.5);
  const side = radius * 2 + 1;
  let pickup = new Uint8ClampedArray(side * side * 4);
  let center = { x: Math.floor(start.x + 1e-9), y: Math.floor(start.y + 1e-9) };
  const weights = Float64Array.from({ length: side * side }, (_, i) =>
    footprint((i % side) - radius, Math.floor(i / side) - radius, size, feather),
  );
  function visit(point, initial) {
    if (!strength) return null;
    const cx = Math.floor(point.x + 1e-9);
    const cy = Math.floor(point.y + 1e-9);
    if (!initial && cx === center.x && cy === center.y) return null;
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
  return (point) => visit(point, false);
}
