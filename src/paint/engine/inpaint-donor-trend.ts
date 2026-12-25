import { fillHarmonic } from './inpaint-harmonic.js';
import type { HoleBounds } from './inpaint-donor-area.js';

/**
 * Tells how far the inside of a donor is from the smooth guess for the hole. It compares
 * the average colors of up to 4 x 4 parts, each at least 4 px wide, so texture passes and
 * another object doesn't.
 */
export function createTrendCheck(
  w: number,
  h: number,
  known: Uint8Array,
  values: Float32Array,
  { left, top, right, bottom }: HoleBounds,
) {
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
  const split = (from: number, to: number) => {
    const parts = Math.max(1, Math.min(4, Math.floor((to + 1 - from) / 4)));
    const at = (i: number) => from + Math.floor(((to + 1 - from) * i) / parts);
    return Array.from({ length: parts }, (_, i) => [at(i), Math.max(at(i) + 1, at(i + 1))] as const);
  };
  const boxes = split(top, bottom).flatMap(([y0, y1]) => split(left, right).map(([x0, x1]) => ({ x0, y0, x1, y1 })));
  const mean = (box: (typeof boxes)[number], dx: number, dy: number, k: number) => {
    const upper = (box.y0 + dy) * stride + k;
    const lower = (box.y1 + dy) * stride + k;
    const from = (box.x0 + dx) * 4;
    const to = (box.x1 + dx) * 4;
    const sum = sums[lower + to] - sums[upper + to] - sums[lower + from] + sums[upper + from];
    return sum / ((box.x1 - box.x0) * (box.y1 - box.y0));
  };
  const wanted = boxes.map((box) => [0, 1, 2, 3].map((k) => mean(box, 0, 0, k)));
  return (dx: number, dy: number) => {
    let error = 0;
    for (let i = 0; i < boxes.length; i++)
      for (let k = 0; k < 4; k++) error += (mean(boxes[i], dx, dy, k) - wanted[i][k]) ** 2;
    return error / (4 * boxes.length);
  };
}
