// Generated from src/paint/engine/upscale-attempts.ts. Do not edit directly.
import { assertUpscaleTiles } from './upscale-tile-plan.js';
export function upscaleAttempts(model, gpu) {
  const { tile, pad } = model;
  assertUpscaleTiles(tile, pad);
  const reduced = Math.max(pad + 1, Math.floor(tile / 2));
  const attempts = [];
  if (gpu) {
    attempts.push({ provider: 'webgpu', tile });
    if (reduced < tile) attempts.push({ provider: 'webgpu', tile: reduced });
  }
  attempts.push({ provider: 'wasm', tile: reduced });
  return attempts;
}
