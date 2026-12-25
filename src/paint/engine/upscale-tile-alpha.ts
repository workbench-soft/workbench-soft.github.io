import { sampleUpscaleAlpha } from './upscale-alpha.js';
import type { UpscaleTileGeometry } from './upscale-tile-types.js';

/**
 * Packs the alpha of a tile as a gray picture, so the model sharpens the outline of a cutout
 * as it sharpens colors. Returns null where the whole tile has one alpha.
 */
export function packUpscaleAlpha(
  rgba: Uint8ClampedArray,
  sourceWidth: number,
  { width, height, left, top }: UpscaleTileGeometry,
  scratch: Float32Array<ArrayBuffer>,
) {
  const plane = width * height;
  const input = scratch.subarray(0, plane * 3);
  const first = rgba[(top * sourceWidth + left) * 4 + 3];
  let even = true;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const alpha = rgba[((top + y) * sourceWidth + left + x) * 4 + 3];
      if (alpha !== first) even = false;
      const p = y * width + x;
      input[p] = input[plane + p] = input[plane * 2 + p] = alpha / 255;
    }
  return even ? null : input;
}

const unit = (value: number) => Math.max(0, Math.min(1, value));

/** Writes the enlarged alpha. Where the source around a pixel is fully clear or solid, it stays so. */
export function writeUpscaleAlpha(
  result: Uint8ClampedArray,
  rgba: Uint8ClampedArray,
  w: number,
  h: number,
  scale: number,
  { x, y, left, top, right, bottom, width, height }: UpscaleTileGeometry,
  data: Float32Array,
) {
  const stride = width * 4;
  const plane = stride * height * 4;
  // The model output is always 4 times larger. At 2x, each pixel is the mean of a 2 x 2 block.
  const block = 4 / scale;
  for (let yy = y * scale; yy < bottom * scale; yy++)
    for (let xx = x * scale; xx < right * scale; xx++) {
      const smooth = sampleUpscaleAlpha(rgba, w, h, xx, yy, scale);
      if (smooth === 0 || smooth === 255) continue;
      let sum = 0;
      for (let dy = 0; dy < block; dy++)
        for (let dx = 0; dx < block; dx++) {
          const p = ((yy - top * scale) * block + dy) * stride + (xx - left * scale) * block + dx;
          for (let channel = 0; channel < 3; channel++) sum += unit(data[channel * plane + p]);
        }
      result[(yy * w * scale + xx) * 4 + 3] = (sum * 255) / (3 * block * block);
    }
}
