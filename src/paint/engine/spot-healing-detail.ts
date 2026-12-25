export type DetailPlane = { w: number; h: number; values: Float32Array; known: Uint8Array };
export type AreaSum = (x0: number, y0: number, x1: number, y1: number) => number;

/** Summed-area table, so the sum over any box costs four reads. */
export function sumTable(w: number, h: number, values: ArrayLike<number>): AreaSum {
  const stride = w + 1;
  const table = new Float64Array(stride * (h + 1));
  for (let y = 0; y < h; y++) {
    let row = 0;
    for (let x = 0; x < w; x++) {
      row += values[y * w + x];
      table[(y + 1) * stride + x + 1] = table[y * stride + x + 1] + row;
    }
  }
  return (x0, y0, x1, y1) =>
    table[y1 * stride + x1] - table[y0 * stride + x1] - table[y1 * stride + x0] + table[y0 * stride + x0];
}

/**
 * Each value minus its local mean over the known pixels, so shading and large shapes drop out.
 * Values must be 0 where a pixel is unknown, and an unknown pixel has no detail.
 */
export function fineDetail({ w, h, values, known }: DetailPlane, radius: number) {
  const sum = sumTable(w, h, values);
  const count = sumTable(w, h, known);
  const detail = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - radius);
    const y1 = Math.min(h, y + radius + 1);
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      if (!known[p]) continue;
      const x0 = Math.max(0, x - radius);
      const x1 = Math.min(w, x + radius + 1);
      detail[p] = values[p] - sum(x0, y0, x1, y1) / count(x0, y0, x1, y1);
    }
  }
  return detail;
}
