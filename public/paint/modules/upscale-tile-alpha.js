// Generated from src/paint/engine/upscale-tile-alpha.ts. Do not edit directly.
import { sampleUpscaleAlpha } from './upscale-alpha.js';
export function packUpscaleAlpha(rgba, sourceWidth, { width, height, left, top }, scratch) {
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
const unit = (value) => Math.max(0, Math.min(1, value));
export function writeUpscaleAlpha(result, rgba, w, h, scale, { x, y, left, top, right, bottom, width, height }, data) {
  const stride = width * 4;
  const plane = stride * height * 4;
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
