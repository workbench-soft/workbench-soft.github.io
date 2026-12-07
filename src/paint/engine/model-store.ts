import { createModelIO } from './model-io.js';
import { createWeightStore } from './model-weights.js';
import { createRuntimeStore } from './model-runtime.js';
import type { ModelPlatform } from './model-cache-types.js';

export function createModelStore(platform: ModelPlatform = globalThis) {
  const io = createModelIO(platform);
  return { ...io, ...createWeightStore(platform, io), ...createRuntimeStore(platform, io) };
}
