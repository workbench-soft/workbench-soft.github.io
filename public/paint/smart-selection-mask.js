// Pure mask-ranking logic shared by the worker and unit tests.

/**
 * @param {ArrayLike<number>} data
 * @param {ArrayLike<number>} scores
 * @param {number} w
 * @param {number} h
 * @param {number} x
 * @param {number} y
 * @returns {Uint8Array | null}
 */
export function bestObjectMask(data, scores, w, h, x, y) {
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
  const mask = new Uint8Array(size);
  for (let i = 0; i < size; i++) mask[i] = data[best * size + i] ? 255 : 0;
  return mask;
}
