// Generated from src/paint/engine/model-store.ts. Do not edit directly.
import { createModelIO } from './model-io.js';
import { createWeightStore } from './model-weights.js';
import { createRuntimeStore } from './model-runtime.js';
export function createModelStore(platform = globalThis) {
  const io = createModelIO(platform);
  return { ...io, ...createWeightStore(platform, io), ...createRuntimeStore(platform, io) };
}
