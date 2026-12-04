import { createModelIO } from './model-io.js';
import { createWeightStore } from './model-weights.js';
import { createRuntimeStore } from './model-runtime.js';

/** @typedef {import('../../../src/paint/engine/model-cache-types.js').ModelPlatform} ModelPlatform */
/** @param {ModelPlatform} [platform] */
export function createModelStore(platform = globalThis) {
  const io = createModelIO(platform);
  return { ...io, ...createWeightStore(platform, io), ...createRuntimeStore(platform, io) };
}
