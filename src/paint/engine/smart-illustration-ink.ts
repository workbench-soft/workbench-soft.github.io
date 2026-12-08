import type { InkBounds, InkSample } from './smart-ink-types.js';

// Extend only color-coherent strokes within the selected illustration's bounds.
// Scalar coefficients avoid temporary arrays and repeated thresholds in the hot loop.
export function extendIllustration(
  bits: Uint8Array,
  rgba: Uint8ClampedArray,
  w: number,
  h: number,
  band: InkBounds,
  sample: InkSample,
) {
  const { ink, bg } = sample;
  const vr = ink[0] - bg[0];
  const vg = ink[1] - bg[1];
  const vb = ink[2] - bg[2];
  const norm = vr * vr + vg * vg + vb * vb;
  if (norm < 144) return;
  const mean = (vr + vg + vb) / 3;
  const cr = vr - mean;
  const cg = vg - mean;
  const cb = vb - mean;
  const chromaNorm = cr * cr + cg * cg + cb * cb;
  const threshold = Math.max(8, Math.sqrt(norm) * 0.08);
  const pad = Math.max(2, Math.round(sample.radius * 0.35));
  const left = Math.max(0, band.left - pad);
  const right = Math.min(w - 1, band.right + pad);
  const top = Math.max(0, band.top - pad);
  const bottom = Math.min(h - 1, band.bottom + pad);
  for (let y = top; y <= bottom; y++) {
    for (let x = left; x <= right; x++) {
      const p = y * w + x;
      const i = p * 4;
      if (bits[p] || rgba[i + 3] < 16) continue;
      const dr = rgba[i] - bg[0];
      const dg = rgba[i + 1] - bg[1];
      const db = rgba[i + 2] - bg[2];
      const alpha = (dr * vr + dg * vg + db * vb) / norm;
      if (alpha < 0.09 || alpha > 1.3) continue;
      if (chromaNorm > 400 && (dr * cr + dg * cg + db * cb) / chromaNorm < 0.07) continue;
      const error = Math.max(Math.abs(dr - alpha * vr), Math.abs(dg - alpha * vg), Math.abs(db - alpha * vb));
      if (error <= threshold) bits[p] = 255;
    }
  }
}
