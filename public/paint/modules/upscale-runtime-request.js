// Generated from src/paint/engine/upscale-runtime-request.ts. Do not edit directly.
import { upscaleTilePlan } from './upscale-tile-plan.js';
export const upscaleRuntimeFiles = [
  'ort.webgpu.min.mjs',
  'ort-wasm-simd-threaded.jsep.mjs',
  'ort-wasm-simd-threaded.jsep.wasm',
];
const record = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
const bytes = (value) => value instanceof ArrayBuffer && value.byteLength > 0;
const pixelsBuffer = (value) => value instanceof Uint8ClampedArray && value.buffer instanceof ArrayBuffer;
export function readUpscaleRuntimeRequest(value) {
  if (!record(value) || !record(value.model) || !record(value.runtime))
    throw new Error('Invalid neural upscale request.');
  const { w, h, scale, model, pixels, runtime } = value;
  if (
    typeof w !== 'number' ||
    typeof h !== 'number' ||
    typeof scale !== 'number' ||
    typeof model.tile !== 'number' ||
    typeof model.pad !== 'number' ||
    !pixelsBuffer(pixels) ||
    !bytes(value.bytes) ||
    !upscaleRuntimeFiles.every((name) => bytes(runtime[name]))
  )
    throw new Error('Invalid neural upscale request.');
  upscaleTilePlan(pixels, w, h, scale, model.tile, model.pad);
  return {
    model: { tile: model.tile, pad: model.pad },
    bytes: value.bytes,
    runtime: Object.fromEntries(upscaleRuntimeFiles.map((name) => [name, runtime[name]])),
    pixels,
    w,
    h,
    scale,
  };
}
