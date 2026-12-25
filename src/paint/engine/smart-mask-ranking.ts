// Pure mask-ranking logic shared by the worker and unit tests.
export function bestObjectMask(
  data: ArrayLike<number>,
  scores: ArrayLike<number>,
  w: number,
  h: number,
  x: number,
  y: number,
): Uint8Array<ArrayBuffer> | null {
  if (!Number.isSafeInteger(w) || !Number.isSafeInteger(h) || w <= 0 || h <= 0) return null;
  const size = w * h;
  if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x >= w || y >= h) return null;
  if (!size || data.length !== scores.length * size) return null;
  const point = y * w + x;
  let best = -1;
  for (let i = 0; i < scores.length; i++) {
    if (!Number.isFinite(scores[i]) || !data[i * size + point]) continue;
    if (best < 0 || scores[i] > scores[best]) best = i;
  }
  if (best < 0) return null;
  // SAM can return a confident part (e.g. a jacket) and a less confident whole
  // object. A click means the object, so prefer a mask that contains the part.
  // The 0.2 limit was measured on 150 photos, see docs/paint-smart-select-quality.md.
  const highest = best;
  let highestArea = 0;
  for (let i = 0; i < size; i++) if (data[highest * size + i]) highestArea++;
  let bestArea = highestArea;
  for (let c = 0; c < scores.length; c++) {
    if (c === highest || !Number.isFinite(scores[c]) || scores[highest] - scores[c] > 0.2) continue;
    if (!data[c * size + point]) continue;
    let area = 0;
    let overlap = 0;
    for (let i = 0; i < size; i++) {
      if (!data[c * size + i]) continue;
      area++;
      if (data[highest * size + i]) overlap++;
    }
    if (area > bestArea && area >= highestArea * 1.25 && area < size * 0.9 && overlap >= highestArea * 0.9) {
      best = c;
      bestArea = area;
    }
  }
  const mask = new Uint8Array(size);
  for (let i = 0; i < size; i++) mask[i] = data[best * size + i] ? 255 : 0;
  return mask;
}
