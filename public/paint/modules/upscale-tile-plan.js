// Generated from src/paint/engine/upscale-tile-plan.ts. Do not edit directly.
import { upscalePlan } from './upscale-plan.js';
export const UPSCALE_TILE_WORKING_SET_BYTES = 32 * 1024 * 1024;
export function assertUpscaleTiles(tile, pad) {
  if (
    !Number.isSafeInteger(tile) ||
    tile < 1 ||
    !Number.isSafeInteger(pad) ||
    pad < 0 ||
    !Number.isSafeInteger(tile + pad * 2)
  )
    throw new Error('Invalid neural tile dimensions.');
}
function maximumTileSide(length, tile, pad) {
  const last = Math.floor((length - 1) / tile);
  const index = Math.min(last, Math.floor(pad / tile));
  const span = (position) => {
    const start = position * tile;
    return Math.min(length, start + tile + pad) - Math.max(0, start - pad);
  };
  return Math.max(span(index), span(Math.min(last, index + 1)));
}
export function upscaleTilePlan(rgba, w, h, scale, tile, pad) {
  const dimensions = upscalePlan(w, h, scale);
  assertUpscaleTiles(tile, pad);
  if (!(rgba instanceof Uint8ClampedArray) || rgba.length !== w * h * 4)
    throw new Error('Invalid neural image pixels.');
  const inputLength = maximumTileSide(w, tile, pad) * maximumTileSide(h, tile, pad) * 3;
  const workingSetBytes = inputLength * Float32Array.BYTES_PER_ELEMENT * 17;
  if (workingSetBytes > UPSCALE_TILE_WORKING_SET_BYTES)
    throw new Error('Neural tile exceeds the 32 MiB processing budget.');
  return { ...dimensions, inputLength, workingSetBytes, total: Math.ceil(w / tile) * Math.ceil(h / tile) };
}
export function upscaleTileGeometry(x, y, w, h, tile, pad) {
  const right = Math.min(w, x + tile);
  const bottom = Math.min(h, y + tile);
  const left = Math.max(0, x - pad);
  const top = Math.max(0, y - pad);
  return {
    x,
    y,
    left,
    top,
    right,
    bottom,
    width: Math.min(w, right + pad) - left,
    height: Math.min(h, bottom + pad) - top,
  };
}
