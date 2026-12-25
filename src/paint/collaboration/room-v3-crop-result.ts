import type { DocumentV2Edit } from './document-v2-editor-types';

type Result = NonNullable<DocumentV2Edit['results']>[number];

/** Keeps the smallest rectangle that holds each changed pixel. A result without one keeps a single pixel. */
export function cropV3Result(result: Result, width: number, current: Uint8ClampedArray): Result {
  const { x, y, w, h } = result.region;
  if (result.mask || result.pixels.length !== w * h * 4) return result;
  const next = new Uint32Array(result.pixels.slice().buffer);
  const shown = new Uint32Array(current.slice().buffer);
  let [left, top, right, bottom] = [w, h, -1, -1];
  for (let row = 0; row < h; row++)
    for (let column = 0; column < w; column++) {
      if (next[row * w + column] === shown[(y + row) * width + x + column]) continue;
      left = Math.min(left, column);
      right = Math.max(right, column);
      top = Math.min(top, row);
      bottom = row;
    }
  if (right < 0) [left, top, right, bottom] = [0, 0, 0, 0];
  const region = { x: x + left, y: y + top, w: right - left + 1, h: bottom - top + 1 };
  const pixels = new Uint8ClampedArray(region.w * region.h * 4);
  for (let row = 0; row < region.h; row++) {
    const start = ((top + row) * w + left) * 4;
    pixels.set(result.pixels.subarray(start, start + region.w * 4), row * region.w * 4);
  }
  return { ...result, region, pixels };
}
