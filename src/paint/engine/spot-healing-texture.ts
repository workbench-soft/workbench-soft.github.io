import type { DirtyRegion } from './dirty-region.js';
import type { RetouchPatch } from './retouch-footprint.js';
import { fineDetail } from './spot-healing-detail.js';
import { findTextureDonor } from './spot-healing-texture-donor.js';

/**
 * Adds pores to a smooth fill. Only the fine detail of the donor moves, capped at the strength of
 * the skin around the spot, so the shape of an eye, a lash or a hair can't come along.
 */
export function addSkinTexture(
  patch: RetouchPatch,
  mask: Uint8ClampedArray,
  box: DirtyRegion,
  repaired: Uint8ClampedArray,
) {
  const radius = Math.max(2, Math.min(8, Math.round(Math.min(box.w, box.h) / 8)));
  const donor = findTextureDonor(patch, mask, box, radius);
  if (!donor) return repaired;
  const { width, height, data } = patch;
  const left = Math.max(0, box.x + donor.dx - radius);
  const top = Math.max(0, box.y + donor.dy - radius);
  const w = Math.min(width, box.x + donor.dx + box.w + radius) - left;
  const h = Math.min(height, box.y + donor.dy + box.h + radius) - top;
  const known = new Uint8Array(w * h);
  for (let p = 0; p < known.length; p++) {
    const i = ((top + Math.floor(p / w)) * width + left + (p % w)) * 4;
    known[p] = mask[i + 3] || data[i + 3] < 128 ? 0 : 1;
  }
  for (let k = 0; k < 3; k++) {
    const values = new Float32Array(w * h);
    for (let p = 0; p < values.length; p++) {
      if (known[p]) values[p] = data[((top + Math.floor(p / w)) * width + left + (p % w)) * 4 + k];
    }
    const detail = fineDetail({ w, h, values, known }, radius);
    for (let y = box.y; y < box.y + box.h; y++) {
      for (let x = box.x; x < box.x + box.w; x++) {
        const i = (y * width + x) * 4;
        const col = x + donor.dx - left;
        const line = y + donor.dy - top;
        // The search may run on every second pixel, so the donor can pass the edge by one.
        if (!mask[i + 3] || col >= w || line >= h) continue;
        const add = detail[line * w + col] * donor.gain;
        repaired[i + k] += Math.max(-donor.limit, Math.min(donor.limit, add));
      }
    }
  }
  return repaired;
}
