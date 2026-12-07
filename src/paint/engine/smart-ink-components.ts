import type { InkPart } from './smart-ink-types.js';

// Label connected ink regions; retain exact pixels, including holes between strokes.
export function inkComponents(bits: Uint8Array, w: number, h: number, x: number, y: number) {
  const labels = new Int32Array(bits.length);
  const queue = new Int32Array(bits.length);
  const parts: InkPart[] = [];
  for (let start = 0; start < bits.length; start++) {
    if (!bits[start] || labels[start]) continue;
    const id = parts.length + 1;
    let head = 0;
    let tail = 1;
    queue[0] = start;
    labels[start] = id;
    const part = { id, left: w, right: -1, top: h, bottom: -1, area: 0, near: Infinity } as InkPart;
    while (head < tail) {
      const i = queue[head++];
      const px = i % w;
      const py = Math.floor(i / w);
      part.left = Math.min(part.left, px);
      part.right = Math.max(part.right, px);
      part.top = Math.min(part.top, py);
      part.bottom = Math.max(part.bottom, py);
      part.near = Math.min(part.near, (px - x) ** 2 + (py - y) ** 2);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = px + dx;
          const ny = py + dy;
          if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
          const j = ny * w + nx;
          if (!bits[j] || labels[j]) continue;
          labels[j] = id;
          queue[tail++] = j;
        }
      }
    }
    part.area = tail;
    part.width = part.right - part.left + 1;
    part.height = part.bottom - part.top + 1;
    // Both derived dimensions have been assigned before publication.
    parts.push(part);
  }
  return { labels, parts };
}

export function groupInk(parts: readonly InkPart[], radius: number, w: number, h: number, x: number, y: number) {
  const candidates = parts.filter((p) => p.area >= 3);
  const seed = candidates.reduce<InkPart | null>((best, p) => (!best || p.near < best.near ? p : best), null);
  if (!seed || seed.near > radius ** 2 || seed.area > w * h * 0.45) return null;
  const ids = new Set([seed.id]);
  // Prefer a nearby tall component if the clicked stroke is a short part of a glyph.
  const anchor = candidates.reduce((best, p) => {
    const horizontalGap = Math.max(0, p.left - x, x - p.right);
    const aligned = y >= p.top - 2 && y <= p.bottom + 2;
    if (!aligned || horizontalGap > Math.max(radius, p.height * 0.8)) return best;
    if (p.height <= best.height || p.height > h * 0.45) return best;
    return p;
  }, seed);
  const bandHeight = anchor.height;
  if (bandHeight < 5 || bandHeight > h * 0.45) return ids;
  const pad = Math.max(2, bandHeight * 0.13);
  const row = candidates.filter(
    (p) => p.top >= anchor.top - pad && p.bottom <= anchor.bottom + pad && p.area <= w * h * 0.25,
  );
  let left = Math.min(anchor.left, seed.left);
  let right = Math.max(anchor.right, seed.right);
  ids.add(anchor.id);
  const gap = Math.max(4, bandHeight * 0.65);
  let changed = true;
  while (changed) {
    changed = false;
    for (const p of row) {
      if (ids.has(p.id) || p.left > right + gap || p.right < left - gap) continue;
      ids.add(p.id);
      left = Math.min(left, p.left);
      right = Math.max(right, p.right);
      changed = true;
    }
  }
  // Do not join arbitrary neighboring compact objects without a line-like arrangement.
  return right - left + 1 >= bandHeight * 1.35 ? ids : new Set([seed.id]);
}
