export function seamRadius(shortSide: number, mode = 'auto') {
  if (mode === 'off') return 0;
  const scale = mode === 'gentle' ? 0.075 : mode === 'strong' ? 0.3 : 0.15;
  return Math.max(2, Math.min(mode === 'strong' ? 32 : 16, Math.round(shortSide * scale)));
}
export function matchInpaintSeam(
  w: number,
  h: number,
  original: Uint8ClampedArray,
  generated: Uint8ClampedArray,
  coverage: Uint8ClampedArray,
  radius: number,
  soften = false,
) {
  // Match the new patch to the real exterior, never mix the old object back in.
  // Propagate exterior color differences a short distance inside the selection.
  const n = w * h;
  const result = new Uint8ClampedArray(original);
  if (radius <= 0) {
    for (let p = 0; p < n; p++) {
      const i = p * 4;
      if (coverage[i + 3]) result.set(generated.subarray(i, i + 4), i);
    }
    return result;
  }
  const distance = new Uint8Array(n);
  const corrections = new Float32Array(n * 3);
  const queue = new Int32Array(n);
  let head = 0,
    tail = 0;
  const adjacent = (p: number, visit: (neighbor: number) => void) => {
    if (p % w) visit(p - 1);
    if (p % w !== w - 1) visit(p + 1);
    if (p >= w) visit(p - w);
    if (p + w < n) visit(p + w);
  };
  radius = Math.max(1, Math.min(32, Math.round(radius)));
  for (let p = 0; p < n; p++) {
    const i = p * 4;
    if (!coverage[i + 3]) continue;
    result.set(generated.subarray(i, i + 4), i);
    let count = 0;
    adjacent(p, (q) => {
      const j = q * 4;
      if (coverage[j + 3] || original[j + 3] < 128 || generated[j + 3] < 128) return;
      count++;
      for (let k = 0; k < 3; k++) {
        let delta = original[j + k] - generated[j + k];
        if (soften && generated[i + 3] >= 128) delta += (original[j + k] - generated[i + k] - delta) * 0.25;
        corrections[p * 3 + k] += Math.max(-96, Math.min(96, delta));
      }
    });
    if (!count) continue;
    for (let k = 0; k < 3; k++) corrections[p * 3 + k] /= count;
    distance[p] = 1;
    queue[tail++] = p;
  }
  while (head < tail) {
    const p = queue[head++];
    if (distance[p] >= radius) continue;
    adjacent(p, (q) => {
      if (distance[q] || !coverage[q * 4 + 3]) return;
      distance[q] = distance[p] + 1;
      for (let k = 0; k < 3; k++) corrections[q * 3 + k] = corrections[p * 3 + k];
      queue[tail++] = q;
    });
  }
  // Smooth propagated offsets across neighboring bands without blurring the image itself.
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < tail; i++) {
      const p = queue[pass ? tail - 1 - i : i];
      if (distance[p] === 1) continue;
      let count = 1;
      const sums = [corrections[p * 3], corrections[p * 3 + 1], corrections[p * 3 + 2]];
      adjacent(p, (q) => {
        if (!distance[q]) return;
        count++;
        for (let k = 0; k < 3; k++) sums[k] += corrections[q * 3 + k];
      });
      for (let k = 0; k < 3; k++) corrections[p * 3 + k] = sums[k] / count;
    }
  }
  for (let i = 0; i < tail; i++) {
    const p = queue[i],
      t = radius === 1 ? 1 : (radius - distance[p]) / (radius - 1);
    const weight = t * t * (3 - 2 * t);
    if (!result[p * 4 + 3]) continue;
    for (let k = 0; k < 3; k++) result[p * 4 + k] += corrections[p * 3 + k] * weight;
  }
  return result;
}
