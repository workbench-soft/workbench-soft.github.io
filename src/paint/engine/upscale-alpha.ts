// Extend opaque colors into hidden RGB pixels to avoid black halos around transparent artwork.
export function extendTransparentRgb(rgba: Uint8ClampedArray, w: number, h: number) {
  const n = w * h;
  let invisible = 0,
    opaque = true;
  for (let p = 0; p < n; p++) {
    const a = rgba[p * 4 + 3];
    if (!a) invisible++;
    if (a !== 255) opaque = false;
  }
  if (!invisible || invisible === n) return opaque;
  const queue = new Int32Array(n);
  const filled = new Uint8Array(n);
  let head = 0,
    tail = 0;
  for (let p = 0; p < n; p++) {
    if (!rgba[p * 4 + 3]) continue;
    filled[p] = 1;
    queue[tail++] = p;
  }
  const copy = (p: number, q: number) => {
    if (filled[q]) return;
    filled[q] = 1;
    for (let k = 0; k < 3; k++) rgba[q * 4 + k] = rgba[p * 4 + k];
    queue[tail++] = q;
  };
  while (head < tail) {
    const p = queue[head++];
    if (p % w) copy(p, p - 1);
    if (p % w !== w - 1) copy(p, p + 1);
    if (p >= w) copy(p, p - w);
    if (p + w < n) copy(p, p + w);
  }
  return opaque;
}

export function sampleUpscaleAlpha(rgba: Uint8ClampedArray, w: number, h: number, x: number, y: number, scale: number) {
  const sx = Math.max(0, Math.min(w - 1, (x + 0.5) / scale - 0.5));
  const sy = Math.max(0, Math.min(h - 1, (y + 0.5) / scale - 0.5));
  const x0 = Math.floor(sx),
    y0 = Math.floor(sy);
  const x1 = Math.min(w - 1, x0 + 1),
    y1 = Math.min(h - 1, y0 + 1);
  const tx = sx - x0,
    ty = sy - y0;
  const at = (xx: number, yy: number) => rgba[(yy * w + xx) * 4 + 3];
  return (at(x0, y0) * (1 - tx) + at(x1, y0) * tx) * (1 - ty) + (at(x0, y1) * (1 - tx) + at(x1, y1) * tx) * ty;
}
