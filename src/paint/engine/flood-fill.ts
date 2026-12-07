export function flood(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  x: number,
  y: number,
  tolerance: number,
  contiguous: boolean,
  allowed?: (index: number) => boolean,
) {
  const result = new Uint8Array(w * h);
  if (x < 0 || x >= w || y < 0 || y >= h) return result;
  const seed = y * w + x,
    offset = seed * 4;
  if (allowed && !allowed(seed)) return result;
  const matches = (i: number) => {
    if (allowed && !allowed(i)) return false;
    const p = i * 4;
    return (
      Math.max(
        Math.abs(data[p] - data[offset]),
        Math.abs(data[p + 1] - data[offset + 1]),
        Math.abs(data[p + 2] - data[offset + 2]),
        Math.abs(data[p + 3] - data[offset + 3]),
      ) <= tolerance
    );
  };
  if (!contiguous) {
    for (let i = 0; i < result.length; i++) if (matches(i)) result[i] = 255;
    return result;
  }
  const queue = new Int32Array(w * h);
  let head = 0,
    tail = 0;
  const visit = (i: number) => {
    if (!result[i] && matches(i)) {
      result[i] = 255;
      queue[tail++] = i;
    }
  };
  visit(seed);
  while (head < tail) {
    const i = queue[head++];
    if (i % w > 0) visit(i - 1);
    if (i % w < w - 1) visit(i + 1);
    if (i >= w) visit(i - w);
    if (i + w < w * h) visit(i + w);
  }
  return result;
}
