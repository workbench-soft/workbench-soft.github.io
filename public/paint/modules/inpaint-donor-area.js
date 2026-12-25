// Generated from src/paint/engine/inpaint-donor-area.ts. Do not edit directly.
export function measureHole(w, h, known) {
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
  const missing = (x0, y0, x1, y1) =>
    integral[y1 * stride + x1] - integral[y0 * stride + x1] - integral[y1 * stride + x0] + integral[y0 * stride + x0];
  return { bounds, missing };
}
export function sampleRing(w, h, known, bounds) {
  const shortSide = Math.min(bounds.right - bounds.left, bounds.bottom - bounds.top) + 1;
  const width = Math.max(2, Math.min(8, Math.ceil(shortSide / 4)));
  const left = Math.max(0, bounds.left - width);
  const top = Math.max(0, bounds.top - width);
  const right = Math.min(w - 1, bounds.right + width);
  const bottom = Math.min(h - 1, bounds.bottom + width);
  const step = Math.max(1, Math.ceil((right - left + bottom - top) / 96));
  const all = [];
  for (let y = top; y <= bottom; y += step)
    for (let x = left; x <= right; x += step) {
      if (x >= bounds.left && x <= bounds.right && y >= bounds.top && y <= bounds.bottom) continue;
      if (known[y * w + x]) all.push(y * w + x);
    }
  const keep = Math.max(1, Math.ceil(all.length / 256));
  return { outer: { left, top, right, bottom }, samples: all.filter((_, i) => i % keep === 0) };
}
export function ringVariance(values, samples) {
  let variance = 0;
  for (let k = 0; k < 4; k++) {
    const mean = samples.reduce((sum, p) => sum + values[p * 4 + k], 0) / samples.length;
    variance += samples.reduce((sum, p) => sum + (values[p * 4 + k] - mean) ** 2, 0) / (4 * samples.length);
  }
  return variance;
}
