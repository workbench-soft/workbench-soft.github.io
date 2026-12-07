// Generated from src/paint/engine/inpaint-donor-search.ts. Do not edit directly.
export function findDonor(input) {
  const { w, h, known, values, bounds, bw, bh, stride, integral, samples, sampleStep, candidates } = input;
  let best = null;
  let bestScore = Infinity;
  const evaluate = (dx, dy) => {
    const x0 = bounds.left + dx,
      y0 = bounds.top + dy;
    const x1 = x0 + bw,
      y1 = y0 + bh;
    if (x0 < 0 || y0 < 0 || x1 > w || y1 > h) return;
    if (
      integral[y1 * stride + x1] -
      integral[y0 * stride + x1] -
      integral[y1 * stride + x0] +
      integral[y0 * stride + x0]
    )
      return;
    let error = 0,
      used = 0;
    for (let s = 0; s < samples.length; s += sampleStep) {
      const [x, y] = samples[s],
        xx = x + dx,
        yy = y + dy;
      if (xx < 0 || yy < 0 || xx >= w || yy >= h || !known[yy * w + xx]) continue;
      const p = (y * w + x) * 4,
        q = (yy * w + xx) * 4;
      for (let k = 0; k < 4; k++) error += (values[p + k] - values[q + k]) ** 2;
      used++;
    }
    const expected = Math.ceil(samples.length / sampleStep);
    if (used < Math.min(8, expected) || used < expected * 0.6) return;
    const score = error / (4 * used) + Math.hypot(dx, dy) * 0.01;
    if (score < bestScore) {
      bestScore = score;
      best = { dx, dy };
    }
  };
  if (samples.length >= 4) {
    for (const key of candidates) evaluate(...key.split(',').map(Number));
    if (best) {
      const { dx, dy } = best;
      for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) evaluate(dx + x, dy + y);
    }
  }
  return { best, bestScore };
}
