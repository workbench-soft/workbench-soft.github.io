import type { HoleBounds } from './inpaint-donor-area.js';

type DonorSearch = {
  w: number;
  h: number;
  known: Uint8Array;
  values: Float32Array;
  bounds: HoleBounds;
  samples: number[];
  variance: number;
  missing: (x0: number, y0: number, x1: number, y1: number) => number;
  trendError: (dx: number, dy: number) => number;
};
type DonorOffset = { dx: number; dy: number };
type DonorMatch = { best: DonorOffset | null; bestScore: number };

const maxOffsets = 12_000;
// The inside weighs more than the ring: a wrong object there is worse than a visible edge.
const trendWeight = 3;
const trusted = 0.05;

/** Tries offsets over the whole area, then each one next to the best. */
export function findDonor(input: DonorSearch): DonorMatch {
  const { w, h, known, values, bounds, samples, variance, missing, trendError } = input;
  const bw = bounds.right - bounds.left + 1;
  const bh = bounds.bottom - bounds.top + 1;
  let best: DonorOffset | null = null;
  let bestScore = Infinity;
  const evaluate = (dx: number, dy: number) => {
    const x0 = bounds.left + dx;
    const y0 = bounds.top + dy;
    if (x0 < 0 || y0 < 0 || x0 + bw > w || y0 + bh > h || missing(x0, y0, x0 + bw, y0 + bh)) return;
    const far = Math.hypot(dx, dy) * 0.01;
    if (far >= bestScore) return;
    let error = 0;
    let used = 0;
    for (const p of samples) {
      const x = (p % w) + dx;
      const y = Math.floor(p / w) + dy;
      if (x < 0 || y < 0 || x >= w || y >= h || !known[y * w + x]) continue;
      for (let k = 0; k < 4; k++) error += (values[p * 4 + k] - values[(y * w + x) * 4 + k]) ** 2;
      used++;
    }
    if (used < Math.min(8, samples.length) || used < samples.length * 0.6) return;
    const ring = error / (4 * used) + far;
    if (ring >= bestScore) return;
    // A strong pattern that fits the ring almost exactly needs no second opinion.
    const doubt = Math.min(1, error / (4 * used) / (variance * trusted + 1e-9));
    const score = ring + trendError(dx, dy) * trendWeight * doubt;
    if (score >= bestScore) return;
    bestScore = score;
    best = { dx, dy };
  };
  const step = Math.max(1, Math.ceil(Math.sqrt(((w - bw + 1) * (h - bh + 1)) / maxOffsets)));
  for (let y = 0; y <= h - bh; y += step)
    for (let x = 0; x <= w - bw; x += step) evaluate(x - bounds.left, y - bounds.top);
  if (best && step > 1) {
    const { dx, dy } = best as DonorOffset;
    for (let y = 1 - step; y < step; y++) for (let x = 1 - step; x < step; x++) evaluate(dx + x, dy + y);
  }
  return { best, bestScore };
}
