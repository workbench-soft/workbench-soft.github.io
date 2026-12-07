import { findDonor } from './inpaint-donor-search.js';
import { seamRadius, matchInpaintSeam } from './inpaint-seam.js';

export function textureRepair(
  w: number,
  h: number,
  rgba: Uint8ClampedArray,
  coverage: Uint8ClampedArray,
  known: Uint8Array,
  values: Float32Array,
  blend: string,
) {
  // Search for an intact translated patch whose surrounding colors match the hole.
  // Reject poor matches instead of copying unrelated objects into the selection.
  const bounds = { left: w, top: h, right: -1, bottom: -1 };
  const stride = w + 1;
  const integral = new Uint32Array(stride * (h + 1));
  for (let y = 0; y < h; y++) {
    let row = 0;
    for (let x = 0; x < w; x++) {
      if (!known[y * w + x]) {
        row++;
        bounds.left = Math.min(bounds.left, x);
        bounds.top = Math.min(bounds.top, y);
        bounds.right = Math.max(bounds.right, x);
        bounds.bottom = Math.max(bounds.bottom, y);
      }
      integral[(y + 1) * stride + x + 1] = integral[y * stride + x + 1] + row;
    }
  }
  const bw = bounds.right - bounds.left + 1;
  const bh = bounds.bottom - bounds.top + 1;
  const ring = Math.max(2, Math.min(8, Math.ceil(Math.min(bw, bh) / 4)));
  const samples: [number, number][] = [];
  const left = Math.max(0, bounds.left - ring);
  const top = Math.max(0, bounds.top - ring);
  const right = Math.min(w - 1, bounds.right + ring);
  const bottom = Math.min(h - 1, bounds.bottom + ring);
  const step = Math.max(1, Math.ceil((right - left + bottom - top) / 96));
  for (let y = top; y <= bottom; y += step)
    for (let x = left; x <= right; x += step) {
      if (x >= bounds.left && x <= bounds.right && y >= bounds.top && y <= bounds.bottom) continue;
      if (known[y * w + x]) samples.push([x, y]);
    }
  const sampleStep = Math.max(1, Math.ceil(samples.length / 256));
  const offsets: number[] = [];
  for (let k = 1; k <= 12; k++) offsets.push(k);
  for (let k = 16; k <= Math.max(w, h); k = Math.ceil(k * 1.35)) offsets.push(k);
  const candidates = new Set<string>();
  for (const distance of offsets)
    for (const dy of [-distance, 0, distance])
      for (const dx of [-distance, 0, distance]) {
        if (dx || dy) candidates.add(dx + ',' + dy);
      }
  const { best, bestScore } = findDonor({
    w,
    h,
    known,
    values,
    bounds,
    bw,
    bh,
    stride,
    integral,
    samples,
    sampleStep,
    candidates,
  });
  if (best && bestScore <= 625) {
    const donor = new Uint8ClampedArray(rgba);
    for (let y = top; y <= bottom; y++)
      for (let x = left; x <= right; x++) {
        const xx = x + best.dx,
          yy = y + best.dy;
        if (xx < 0 || yy < 0 || xx >= w || yy >= h || !known[yy * w + xx]) continue;
        const q = (yy * w + xx) * 4;
        donor.set(rgba.subarray(q, q + 4), (y * w + x) * 4);
      }
    const radius = seamRadius(Math.min(bw, bh), blend);
    return matchInpaintSeam(w, h, rgba, donor, coverage, radius);
  }
  return null;
}
