import { matchInpaintSeam, seamRadius } from './inpaint-seam.js';
import { spotDonorPenalty } from './spot-healing-score.js';
import type { DirtyRegion } from './dirty-region.js';
import type { RetouchPatch } from './retouch-footprint.js';

type Sample = { x: number; y: number; index: number };

// A clipped donor ring can still identify an intact nearby patch. Unlike a
// whole-image repair, this search is limited to the local brush context.
export function spotHealingDonor(patch: RetouchPatch, mask: Uint8ClampedArray, box: DirtyRegion) {
  const { width: w, height: h, data } = patch;
  const stride = w + 1;
  const integral = new Uint32Array(stride * (h + 1));
  for (let y = 0; y < h; y++) {
    let count = 0;
    for (let x = 0; x < w; x++) {
      if (mask[(y * w + x) * 4 + 3]) count++;
      integral[(y + 1) * stride + x + 1] = integral[y * stride + x + 1] + count;
    }
  }
  const ring = Math.max(2, Math.min(8, Math.ceil(Math.min(box.w, box.h) / 4)));
  const samples: Sample[] = [];
  const step = Math.max(1, Math.ceil((box.w + box.h + ring * 4) / 96));
  const left = Math.max(0, box.x - ring);
  const top = Math.max(0, box.y - ring);
  const right = Math.min(w, box.x + box.w + ring);
  const bottom = Math.min(h, box.y + box.h + ring);
  for (let y = top; y < bottom; y += step) {
    for (let x = left; x < right; x += step) {
      if (x >= box.x && x < box.x + box.w && y >= box.y && y < box.y + box.h) continue;
      const index = (y * w + x) * 4;
      if (!mask[index + 3]) samples.push({ x, y, index });
    }
  }
  if (samples.length < 8) return null;
  const penalty = spotDonorPenalty(patch, box, samples);
  let bestScore = Infinity;
  let best = { dx: 0, dy: 0 };
  function evaluate(dx: number, dy: number) {
    const x0 = box.x + dx;
    const y0 = box.y + dy;
    const x1 = x0 + box.w;
    const y1 = y0 + box.h;
    if (x0 < 0 || y0 < 0 || x1 > w || y1 > h) return;
    if (
      integral[y1 * stride + x1] -
      integral[y0 * stride + x1] -
      integral[y1 * stride + x0] +
      integral[y0 * stride + x0]
    )
      return;
    let error = 0;
    let used = 0;
    for (const s of samples) {
      const x = s.x + dx;
      const y = s.y + dy;
      if (x < 0 || y < 0 || x >= w || y >= h) continue;
      const q = (y * w + x) * 4;
      if (mask[q + 3]) continue;
      const a = data[s.index + 3];
      const b = data[q + 3];
      error += (a - b) ** 2;
      for (let k = 0; k < 3; k++) error += ((data[s.index + k] * a - data[q + k] * b) / 255) ** 2;
      used++;
    }
    if (used < Math.max(8, samples.length * 0.35)) return;
    const match = error / (used * 4) + 40 * (1 - used / samples.length) + Math.hypot(dx, dy) * 0.01;
    if (match > 100 || match >= bestScore) return;
    const score = match + penalty(dx, dy);
    if (score < bestScore) {
      best = { dx, dy };
      bestScore = score;
    }
  }
  for (let distance = 1; distance <= Math.max(w, h); distance += Math.max(1, Math.floor(distance / 12))) {
    for (const dy of [-distance, 0, distance]) {
      for (const dx of [-distance, 0, distance]) if (dx || dy) evaluate(dx, dy);
    }
  }
  if (bestScore > 100) return null;
  const donor = data.slice();
  for (let y = top; y < bottom; y++) {
    for (let x = left; x < right; x++) {
      const sx = x + best.dx;
      const sy = y + best.dy;
      if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue;
      const i = (sy * w + sx) * 4;
      if (!mask[i + 3]) donor.set(data.subarray(i, i + 4), (y * w + x) * 4);
    }
  }
  return matchInpaintSeam(w, h, data, donor, mask, seamRadius(Math.min(box.w, box.h)));
}
