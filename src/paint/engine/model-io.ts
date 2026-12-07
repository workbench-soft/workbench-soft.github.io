import { modelCacheName } from './model-config.js';
import { readModelResponse } from './model-response.js';
import type { ModelAsset, ModelIO, ModelPlatform, ModelProgress } from './model-cache-types.js';

export function createModelIO(platform: ModelPlatform): ModelIO {
  function modelKey(model: Pick<ModelAsset, 'hash'>) {
    return platform.location.origin + '/paint/model-cache/' + model.hash + '.onnx';
  }
  function modelUrl(model: Pick<ModelAsset, 'repo'>) {
    return 'https://huggingface.co/skillsafe-ai/' + model.repo + '/resolve/main/model.onnx';
  }
  async function openModelCache() {
    try {
      return await platform.caches.open(modelCacheName);
    } catch {
      return null;
    }
  }
  async function verifyModel(bytes: ArrayBuffer, hash: string) {
    if (!bytes.byteLength || bytes.byteLength > 80 * 1024 * 1024) return false;
    const digest = await platform.crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('') === hash;
  }
  async function downloadBytes(
    url: string,
    signal?: AbortSignal,
    progress?: ModelProgress,
    maxBytes = 80 * 1024 * 1024,
  ) {
    signal?.throwIfAborted();
    const timeout = AbortSignal.timeout(180000);
    const downloadSignal = signal ? AbortSignal.any([signal, timeout]) : timeout;
    const response = await platform.fetch(url, { cache: 'no-store', credentials: 'omit', signal: downloadSignal });
    return readModelResponse(response, downloadSignal, progress, maxBytes);
  }
  return { modelKey, modelUrl, openModelCache, verifyModel, downloadBytes };
}
