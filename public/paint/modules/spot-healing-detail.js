// Generated from src/paint/engine/spot-healing-detail.ts. Do not edit directly.
export function sumTable(w, h, values) {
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
export function fineDetail({ w, h, values, known }, radius) {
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
