import type { RetouchPatch } from './retouch-footprint.js';
import { localMeans } from './retouch-local-mean.js';

export const edgeCutoff = 32;

/** The local mean spans about `fine` px, so it leaves pores out. Blotches reach up to `wide` px. */
export function smoothingScale(size: number) {
  const brush = Math.min(200, size);
  // A brush up to 16 px works on single pixels only, and the blotch pass is complete from 48 px.
  const blotch = Math.max(0, Math.min(1, (brush - 16) / 32));
  const fine = Math.max(1, Math.round(brush / 28));
  const wide = Math.max(2, Math.round(brush / 4));
  return { blotch, fine, wide, halo: blotch ? fine * 2 + wide : 1 };
}

const similar = (difference: number) => (difference >= edgeCutoff ? 0 : (1 - difference / edgeCutoff) ** 2);

/**
 * How far to move each pixel so that its local mean meets the mean of the skin around it. Pores
 * keep their contrast, since every pixel near one point moves by the same amount.
 */
export function blotchCorrection(patch: RetouchPatch, size: number) {
  const { width: w, height: h, data } = patch;
  const { fine, wide } = smoothingScale(size);
  const means = localMeans(patch, fine);
  // Beside a strong edge the local mean mixes both sides, so it counts less there, down to nothing.
  const trust = new Float32Array(w * h);
  for (let p = 0; p < trust.length; p++) {
    let mixed = 0;
    for (let k = 0; k < 3; k++) mixed = Math.max(mixed, Math.abs(data[p * 4 + k] - means[p * 3 + k]));
    trust[p] = (similar(mixed) * data[p * 4 + 3]) / 255;
  }
  const pairs = Array.from({ length: 8 }, (_, n) => {
    const angle = ((n % 4) + (n < 4 ? 0 : 0.5)) * (Math.PI / 4);
    const reach = n < 4 ? wide : wide * 0.55;
    return [Math.round(Math.cos(angle) * reach), Math.round(Math.sin(angle) * reach)];
  });
  function similarity(p: number, x: number, y: number) {
    if (x < 0 || y < 0 || x >= w || y >= h) return 0;
    const q = (y * w + x) * 3;
    const apart = Math.max(
      Math.abs(means[q] - means[p]),
      Math.abs(means[q + 1] - means[p + 1]),
      Math.abs(means[q + 2] - means[p + 2]),
    );
    return similar(apart) * trust[y * w + x];
  }
  return (x: number, y: number, out: Float32Array) => {
    const p = (y * w + x) * 3;
    const own = trust[y * w + x];
    out.fill(0);
    if (!own) return;
    let total = 0;
    for (const [dx, dy] of pairs) {
      // Both sides share the lower weight. A slope then cancels out, so a soft shadow keeps its shape.
      const ahead = similarity(p, x + dx, y + dy);
      const weight = ahead && Math.min(ahead, similarity(p, x - dx, y - dy));
      if (!weight) continue;
      total += weight;
      const q = ((y + dy) * w + x + dx) * 3;
      const r = ((y - dy) * w + x - dx) * 3;
      for (let k = 0; k < 3; k++) out[k] += ((means[q + k] + means[r + k]) / 2 - means[p + k]) * weight;
    }
    for (let k = 0; k < 3; k++) out[k] *= own / (total + 0.5);
  };
}
