import type { InkSample } from './smart-ink-types.js';

type Rgba = Uint8ClampedArray;

// Estimate local background and snap a click in a letter's gap to nearby ink.
const distance = (a: readonly number[], b: readonly number[]) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
const colorAt = (rgba: Rgba, i: number) => [rgba[i * 4], rgba[i * 4 + 1], rgba[i * 4 + 2], rgba[i * 4 + 3]];

export function findInk(rgba: Rgba, w: number, h: number, x: number, y: number): InkSample | null {
  const radius = Math.max(6, Math.min(32, Math.round(Math.min(w, h) * 0.04)));
  const bins = new Map<string, { sum: number[]; n: number; near: number }>();
  for (let yy = Math.max(0, y - radius); yy <= Math.min(h - 1, y + radius); yy++) {
    for (let xx = Math.max(0, x - radius); xx <= Math.min(w - 1, x + radius); xx++) {
      const c = colorAt(rgba, yy * w + xx);
      if (c[3] < 16) c.fill(0);
      const key = c.map((v) => v >> 5).join(',');
      let bin = bins.get(key);
      if (!bin) {
        bin = { sum: [0, 0, 0, 0], n: 0, near: Infinity };
        bins.set(key, bin);
      }
      for (let j = 0; j < 4; j++) bin.sum[j] += c[j];
      bin.n++;
      bin.near = Math.min(bin.near, Math.hypot(xx - x, yy - y));
    }
  }
  const colors = [...bins.values()].map((b) => ({ ...b, color: b.sum.map((v) => v / b.n) }));
  colors.sort((a, b) => b.n - a.n);
  const bg = colors[0]?.color;
  if (!bg) return null;
  let ink: number[] | null = null;
  let best = 0;
  for (const c of colors) {
    const contrast = distance(c.color, bg);
    if (c.n < 4 || c.color[3] < 16 || contrast < 42) continue;
    const score = (c.n * Math.min(contrast, 160)) / (1 + c.near * 0.2);
    if (score > best) {
      best = score;
      ink = c.color;
    }
  }
  return ink ? { ink, bg, radius } : null;
}

export function inkMask(rgba: Rgba, w: number, h: number, ink: readonly number[], bg: readonly number[]) {
  const bits = new Uint8Array(w * h);
  const separation = distance(ink, bg);
  const tolerance = Math.max(22, Math.min(72, separation * 0.65));
  for (let i = 0; i < bits.length; i++) {
    const p = i * 4;
    if (rgba[p + 3] < 16) continue;
    let di = 0;
    let db = 0;
    for (let c = 0; c < 4; c++) {
      di = Math.max(di, Math.abs(rgba[p + c] - ink[c]));
      db = Math.max(db, Math.abs(rgba[p + c] - bg[c]));
    }
    if (di <= tolerance && db > di) bits[i] = 255;
  }
  return bits;
}
