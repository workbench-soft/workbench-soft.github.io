import { extendTransparentRgb } from './upscale-alpha.js';
import { upscaleTileGeometry, upscaleTilePlan } from './upscale-tile-plan.js';
import { packUpscaleTile } from './upscale-tile-input.js';
import { writeUpscaleTile } from './upscale-tile-output.js';
import type { UpscaleTileInference } from './upscale-tile-types.js';

export async function upscaleTiles(
  rgba: Uint8ClampedArray,
  w: number,
  h: number,
  scale: number,
  tile: number,
  pad: number,
  infer: UpscaleTileInference,
  progress: (done: number, total: number) => void,
) {
  const { width, height, inputLength, total } = upscaleTilePlan(rgba, w, h, scale, tile, pad);
  const result = new Uint8ClampedArray(width * height * 4);
  const scratch = new Float32Array(inputLength);
  const opaque = extendTransparentRgb(rgba, w, h);
  let done = 0;
  for (let y = 0; y < h; y += tile)
    for (let x = 0; x < w; x += tile) {
      const geometry = upscaleTileGeometry(x, y, w, h, tile, pad);
      const input = packUpscaleTile(rgba, w, geometry, scratch);
      const prediction = await infer(input, geometry.width, geometry.height);
      try {
        writeUpscaleTile(result, rgba, w, h, scale, opaque, geometry, prediction);
      } finally {
        prediction?.dispose?.();
      }
      progress(++done, total);
    }
  return { width, height, pixels: result };
}
