import { modelCacheName } from './model-config.js';
import { readModelResponse } from './model-response.js';
/** @import { ModelAsset, ModelIO, ModelPlatform, ModelProgress } from '../../../src/paint/engine/model-cache-types.js' */

/** @param {ModelPlatform} platform @returns {ModelIO} */
export function createModelIO(platform) {
  /** @param {Pick<ModelAsset, 'hash'>} model */
  function modelKey(model) {
    return platform.location.origin + '/paint/model-cache/' + model.hash + '.onnx';
  }
  /** @param {Pick<ModelAsset, 'repo'>} model */
  function modelUrl(model) {
    return 'https://huggingface.co/skillsafe-ai/' + model.repo + '/resolve/main/model.onnx';
  }
  async function openModelCache() {
    try {
      return await platform.caches.open(modelCacheName);
    } catch {
      return null;
    }
  }
  /** @param {ArrayBuffer} bytes @param {string} hash */
  async function verifyModel(bytes, hash) {
    if (!bytes.byteLength || bytes.byteLength > 80 * 1024 * 1024) return false;
    const digest = await platform.crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('') === hash;
  }
  /** @param {string} url @param {AbortSignal} [signal] @param {ModelProgress} [progress] */
  async function downloadBytes(url, signal, progress, maxBytes = 80 * 1024 * 1024) {
    signal?.throwIfAborted();
    const timeout = AbortSignal.timeout(180000);
    const downloadSignal = signal ? AbortSignal.any([signal, timeout]) : timeout;
    const response = await platform.fetch(url, { cache: 'no-store', credentials: 'omit', signal: downloadSignal });
    return readModelResponse(response, downloadSignal, progress, maxBytes);
  }
  return { modelKey, modelUrl, openModelCache, verifyModel, downloadBytes };
}
