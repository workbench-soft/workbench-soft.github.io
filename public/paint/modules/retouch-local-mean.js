// Generated from src/paint/engine/retouch-local-mean.ts. Do not edit directly.
function sumRow(from, to, start, length, radius) {
  let sum = 0;
  for (let n = 0; n < Math.min(radius, length); n++) sum += from[start + n];
  for (let n = 0; n < length; n++) {
    if (n + radius < length) sum += from[start + n + radius];
    to[start + n] = sum;
    if (n >= radius) sum -= from[start + n - radius];
  }
}
function sumColumns(from, to, w, h, radius) {
  const sum = new Float32Array(w);
  const add = (row, sign) => {
    for (let x = 0; x < w; x++) sum[x] += sign * from[row * w + x];
  };
  for (let y = 0; y < Math.min(radius, h); y++) add(y, 1);
  for (let y = 0; y < h; y++) {
    if (y + radius < h) add(y + radius, 1);
    to.set(sum, y * w);
    if (y >= radius) add(y - radius, -1);
  }
}
function sumTwice(plane, w, h, radius) {
  const other = new Float32Array(plane.length);
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < h; y++) sumRow(plane, other, y * w, w, radius);
    sumColumns(other, plane, w, h, radius);
  }
  return plane;
}
export function localMeans({ width: w, height: h, data }, radius) {
  const alpha = new Float32Array(w * h);
  for (let p = 0; p < alpha.length; p++) alpha[p] = data[p * 4 + 3] / 255;
  const means = new Float32Array(w * h * 3);
  const planes = [0, 1, 2].map((k) => {
    const plane = new Float32Array(w * h);
    for (let p = 0; p < plane.length; p++) plane[p] = alpha[p] * data[p * 4 + k];
    return sumTwice(plane, w, h, radius);
  });
  const total = sumTwice(alpha, w, h, radius);
  for (let p = 0; p < total.length; p++) {
    if (total[p] > 0.001) for (let k = 0; k < 3; k++) means[p * 3 + k] = planes[k][p] / total[p];
  }
  return means;
}
