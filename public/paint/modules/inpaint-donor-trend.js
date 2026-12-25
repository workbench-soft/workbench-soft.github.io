// Generated from src/paint/engine/inpaint-donor-trend.ts. Do not edit directly.
import { fillHarmonic } from './inpaint-harmonic.js';
export function createTrendCheck(w, h, known, values, { left, top, right, bottom }) {
  const guess = values.slice();
  fillHarmonic(w, h, known, guess);
  const stride = (w + 1) * 4;
  const sums = new Float64Array(stride * (h + 1));
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      for (let k = 0; k < 4; k++) {
        const i = (y + 1) * stride + (x + 1) * 4 + k;
        sums[i] = guess[(y * w + x) * 4 + k] + sums[i - 4] + sums[i - stride] - sums[i - stride - 4];
      }
  const split = (from, to) => {
    const parts = Math.max(1, Math.min(4, Math.floor((to + 1 - from) / 4)));
    const at = (i) => from + Math.floor(((to + 1 - from) * i) / parts);
    return Array.from({ length: parts }, (_, i) => [at(i), Math.max(at(i) + 1, at(i + 1))]);
  };
  const boxes = split(top, bottom).flatMap(([y0, y1]) => split(left, right).map(([x0, x1]) => ({ x0, y0, x1, y1 })));
  const mean = (box, dx, dy, k) => {
    const upper = (box.y0 + dy) * stride + k;
    const lower = (box.y1 + dy) * stride + k;
    const from = (box.x0 + dx) * 4;
    const to = (box.x1 + dx) * 4;
    const sum = sums[lower + to] - sums[upper + to] - sums[lower + from] + sums[upper + from];
    return sum / ((box.x1 - box.x0) * (box.y1 - box.y0));
  };
  const wanted = boxes.map((box) => [0, 1, 2, 3].map((k) => mean(box, 0, 0, k)));
  return (dx, dy) => {
    let error = 0;
    for (let i = 0; i < boxes.length; i++)
      for (let k = 0; k < 4; k++) error += (mean(boxes[i], dx, dy, k) - wanted[i][k]) ** 2;
    return error / (4 * boxes.length);
  };
}
