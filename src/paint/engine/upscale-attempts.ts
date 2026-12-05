import { assertUpscaleTiles } from './upscale-tile-plan.js';

export type UpscaleModelTiles = { tile: number; pad: number };
export type UpscaleAttempt = { provider: 'webgpu' | 'wasm'; tile: number };

export function upscaleAttempts(model: UpscaleModelTiles, gpu: boolean): UpscaleAttempt[] {
  const { tile, pad } = model;
  assertUpscaleTiles(tile, pad);
  const reduced = Math.max(pad + 1, Math.floor(tile / 2));
  const attempts: UpscaleAttempt[] = [];
  if (gpu) {
    attempts.push({ provider: 'webgpu', tile });
    if (reduced < tile) attempts.push({ provider: 'webgpu', tile: reduced });
  }
  attempts.push({ provider: 'wasm', tile: reduced });
  return attempts;
}
