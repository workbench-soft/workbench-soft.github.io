import type { DirtyRegion } from './dirty-region.js';
import type { RetouchPatch } from './retouch-footprint.js';
import { fineDetail, sumTable } from './spot-healing-detail.js';

export type TextureDonor = { dx: number; dy: number; gain: number; limit: number };
// Pores measure 2 to 8 levels on the portraits. Around an eye the "texture" is lashes, at 15 or more.
const strongestTexture = 12;
const blocks = 4;

/** Finds skin whose fine texture is as strong, and as even, as the skin around the repair. */
export function findTextureDonor(patch: RetouchPatch, mask: Uint8ClampedArray, box: DirtyRegion, radius: number) {
  const { data } = patch;
  // Half the pixels each way are enough to compare the texture of a large area.
  const scale = Math.min(box.w, box.h) >= 48 ? 2 : 1;
  const w = Math.floor(patch.width / scale);
  const h = Math.floor(patch.height / scale);
  const values = new Float32Array(w * h);
  const known = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * patch.width + x) * scale * 4;
      if (mask[i + 3] || data[i + 3] < 128) continue;
      known[y * w + x] = 1;
      values[y * w + x] = data[i] * 0.2126 + data[i + 1] * 0.7152 + data[i + 2] * 0.0722;
    }
  }
  const energy = sumTable(
    w,
    h,
    fineDetail({ w, h, values, known }, Math.max(1, Math.round(radius / scale))).map((value) => value * value),
  );
  const usable = sumTable(w, h, known);
  const left = Math.floor(box.x / scale);
  const top = Math.floor(box.y / scale);
  const bw = Math.max(3, Math.ceil(box.w / scale / blocks));
  const bh = Math.max(3, Math.ceil(box.h / scale / blocks));
  const wide = Math.ceil(box.w / scale);
  const high = Math.ceil(box.h / scale);
  const ring: number[] = [];
  for (let y = top - bh; y <= top + high; y += bh) {
    for (let x = left - bw; x <= left + wide; x += bw) {
      if (x < 0 || y < 0 || x + bw > w || y + bh > h || usable(x, y, x + bw, y + bh) < bw * bh) continue;
      ring.push(energy(x, y, x + bw, y + bh) / (bw * bh));
    }
  }
  if (ring.length < 3) return null;
  // A hair or an edge fills only some blocks, so the lower middle describes the skin.
  const target = ring.sort((a, b) => a - b)[Math.floor((ring.length - 1) * 0.4)];
  if (target < 1 || target > strongestTexture ** 2) return null;
  const step = Math.max(1, Math.floor(Math.min(wide, high) / 8));
  let best: TextureDonor | null = null;
  // An even donor scores 2 ln 2. One more ln 2 is the limit, since a rougher or patchier donor would bring its own marks.
  let bestScore = 3 * Math.LN2;
  for (let y = 0; y + high <= h; y += step) {
    for (let x = 0; x + wide <= w; x += step) {
      if (usable(x, y, x + wide, y + high) < wide * high) continue;
      const mean = Math.max(0.5, energy(x, y, x + wide, y + high) / (wide * high));
      const away = Math.hypot(x - left, y - top) / Math.max(wide, high);
      const base = Math.abs(Math.log(mean / target)) + away * 0.1;
      if (base >= bestScore) continue;
      let roughest = 0;
      for (let by = 0; by + bh <= high; by += bh)
        for (let bx = 0; bx + bw <= wide; bx += bw)
          roughest = Math.max(roughest, energy(x + bx, y + by, x + bx + bw, y + by + bh) / (bw * bh));
      const score = base + 2 * Math.log(1 + roughest / target);
      if (score >= bestScore) continue;
      bestScore = score;
      const gain = Math.max(0.5, Math.min(1.5, Math.sqrt(target / mean)));
      best = { dx: (x - left) * scale, dy: (y - top) * scale, gain, limit: 2.5 * Math.sqrt(target) };
    }
  }
  return best;
}
