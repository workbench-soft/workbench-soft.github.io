import { sampleUpscaleAlpha } from './upscale-alpha.js';
import type { UpscaleTileGeometry, UpscaleTilePrediction } from './upscale-tile-types.js';

export function validatePrediction(prediction: UpscaleTilePrediction, width: number, height: number) {
  if (!prediction || typeof prediction !== 'object') throw new Error('Unexpected neural model output dimensions.');
  const { dims, data } = prediction;
  if (
    !Array.isArray(dims) ||
    dims.length !== 4 ||
    dims[0] !== 1 ||
    dims[1] !== 3 ||
    dims[2] !== height ||
    dims[3] !== width ||
    !(data instanceof Float32Array) ||
    data.length !== width * height * 3
  )
    throw new Error('Unexpected neural model output dimensions.');
  for (let i = 0; i < data.length; i++) {
    if (!Number.isFinite(data[i])) throw new Error('The neural model returned invalid pixel values.');
  }
}

function writeNativeTile(
  result: Uint8ClampedArray,
  rgba: Uint8ClampedArray,
  w: number,
  h: number,
  opaque: boolean,
  tile: UpscaleTileGeometry,
  data: Float32Array,
) {
  const stride = tile.width * 4;
  const plane = stride * tile.height * 4;
  for (let y = tile.y * 4; y < tile.bottom * 4; y++) {
    const sourceRow = (y - tile.top * 4) * stride - tile.left * 4;
    let destination = (y * w * 4 + tile.x * 4) * 4;
    for (let x = tile.x * 4; x < tile.right * 4; x++, destination += 4) {
      const source = sourceRow + x;
      // Finite values were validated; Uint8ClampedArray supplies the same saturation.
      result[destination] = data[source] * 255;
      result[destination + 1] = data[plane + source] * 255;
      result[destination + 2] = data[plane * 2 + source] * 255;
      result[destination + 3] = opaque ? 255 : sampleUpscaleAlpha(rgba, w, h, x, y, 4);
    }
  }
}

const clamped = (value: number) => Math.max(0, Math.min(1, value));

export function writeUpscaleTile(
  result: Uint8ClampedArray,
  rgba: Uint8ClampedArray,
  w: number,
  h: number,
  scale: number,
  opaque: boolean,
  geometry: UpscaleTileGeometry,
  prediction: UpscaleTilePrediction,
) {
  const { x, y, left, top, right, bottom, width, height } = geometry;
  const ow = width * 4;
  const oh = height * 4;
  validatePrediction(prediction, ow, oh);
  if (scale === 4) return writeNativeTile(result, rgba, w, h, opaque, geometry, prediction.data);
  const outPlane = ow * oh;
  const outputWidth = w * scale;
  const data = prediction.data;
  // Discard padded borders. At 2×, area-average the native 4× output.
  for (let yy = y * scale; yy < bottom * scale; yy++)
    for (let xx = x * scale; xx < right * scale; xx++) {
      const source = (yy - top * scale) * 2 * ow + (xx - left * scale) * 2;
      const q = (yy * outputWidth + xx) * 4;
      for (let channel = 0; channel < 3; channel++) {
        const p = channel * outPlane + source;
        const sum = clamped(data[p]) + clamped(data[p + 1]) + clamped(data[p + ow]) + clamped(data[p + ow + 1]);
        result[q + channel] = (sum * 255) / 4;
      }
      result[q + 3] = opaque ? 255 : sampleUpscaleAlpha(rgba, w, h, xx, yy, scale);
    }
}
