// Generated from src/paint/engine/inpaint-donor.ts. Do not edit directly.
import { measureHole, ringVariance, sampleRing } from './inpaint-donor-area.js';
import { findDonor } from './inpaint-donor-search.js';
import { createTrendCheck } from './inpaint-donor-trend.js';
import { seamRadius, matchInpaintSeam } from './inpaint-seam.js';
export function textureRepair(w, h, rgba, coverage, known, values, blend) {
  const { bounds, missing } = measureHole(w, h, known);
  const { outer, samples } = sampleRing(w, h, known, bounds);
  if (samples.length < 4) return null;
  const variance = ringVariance(values, samples);
  const trendError = createTrendCheck(w, h, known, values, bounds);
  const { best, bestScore } = findDonor({ w, h, known, values, bounds, samples, variance, missing, trendError });
  if (!best || bestScore > Math.max(625, variance)) return null;
  const donor = new Uint8ClampedArray(rgba);
  for (let y = outer.top; y <= outer.bottom; y++)
    for (let x = outer.left; x <= outer.right; x++) {
      const xx = x + best.dx;
      const yy = y + best.dy;
      if (xx < 0 || yy < 0 || xx >= w || yy >= h || !known[yy * w + xx]) continue;
      const q = (yy * w + xx) * 4;
      donor.set(rgba.subarray(q, q + 4), (y * w + x) * 4);
    }
  const shortSide = Math.min(bounds.right - bounds.left, bounds.bottom - bounds.top) + 1;
  return matchInpaintSeam(w, h, rgba, donor, coverage, seamRadius(shortSide, blend));
}
