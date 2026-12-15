import type { DirtyRegion } from './dirty-region.js';
import type { LiquifyField, Vector } from './liquify-field.js';

export type LiquifyMode = 'push' | 'pucker' | 'bloat' | 'reconstruct';
export type LiquifyDab = {
  center: Vector;
  delta: Vector;
  size: number;
  strength: number;
  feather: number;
  mode: LiquifyMode;
};
const unit = (value: number) => (Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0);

export function applyLiquifyDab(
  field: LiquifyField,
  dab: LiquifyDab,
  mask?: (x: number, y: number) => number,
): DirtyRegion | null {
  const { center, delta, mode } = dab;
  if (![center.x, center.y, delta.x, delta.y, dab.size, dab.strength, dab.feather].every(Number.isFinite)) {
    return null;
  }
  const strength = unit(dab.strength);
  if (!strength || (mode === 'push' && !delta.x && !delta.y)) return null;
  const radius = Math.max(0.5, Math.min(512, dab.size / 2));
  const outer = radius + 0.5;
  const inner = Math.max(0, radius * (1 - unit(dab.feather)) - 0.5);
  const x = Math.max(0, Math.floor(center.x - outer));
  const y = Math.max(0, Math.floor(center.y - outer));
  const w = Math.min(field.width, Math.ceil(center.x + outer)) - x;
  const h = Math.min(field.height, Math.ceil(center.y + outer)) - y;
  if (w <= 0 || h <= 0) return null;
  const staged = new Float32Array(w * h * 2);
  const pushScale = Math.min(1, (radius * 0.5) / Math.max(1e-9, Math.hypot(delta.x, delta.y)));

  // Compose the inverse map, not the previously resampled image. All pixels in
  // a dab sample the old field before any staged changes are installed.
  for (let row = 0; row < h; row++) {
    for (let col = 0; col < w; col++) {
      const px = x + col;
      const py = y + row;
      const vx = px + 0.5 - center.x;
      const vy = py + 0.5 - center.y;
      const t = unit((outer - Math.hypot(vx, vy)) / (outer - inner));
      const weight = t * t * (3 - 2 * t) * strength * (mask ? unit(mask(px, py)) : 1);
      const i = (row * w + col) * 2;
      const old = field.get(px, py);
      if (!weight || mode === 'reconstruct') {
        staged[i] = old.x * (1 - weight);
        staged[i + 1] = old.y * (1 - weight);
        continue;
      }
      const radial = mode === 'pucker' ? 0.25 : -0.25;
      const dx = mode === 'push' ? -delta.x * pushScale : vx * radial;
      const dy = mode === 'push' ? -delta.y * pushScale : vy * radial;
      const source = field.sourceAt(px + dx * weight, py + dy * weight);
      staged[i] = source.x - px;
      staged[i + 1] = source.y - py;
    }
  }
  let minX = x + w,
    minY = y + h,
    maxX = -1,
    maxY = -1;
  for (let row = 0; row < h; row++) {
    for (let col = 0; col < w; col++) {
      const i = (row * w + col) * 2;
      const px = x + col;
      const py = y + row;
      if (!field.set(px, py, { x: staged[i], y: staged[i + 1] })) continue;
      minX = Math.min(minX, px);
      minY = Math.min(minY, py);
      maxX = Math.max(maxX, px);
      maxY = Math.max(maxY, py);
    }
  }
  return maxX < 0 ? null : { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}
