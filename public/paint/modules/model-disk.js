import { modelHeaders } from './model-config.js';
/** @import { ModelDiskStorage, ModelPlatform } from '../../../src/paint/engine/model-cache-types.js' */

/** @param {ModelPlatform} platform */
export function createDiskStore(platform) {
  /** @param {AbortSignal} [signal] @returns {Promise<ModelDiskStorage | null>} */
  async function detectModelStorage(signal) {
    signal?.throwIfAborted();
    if (platform.location.hostname !== '127.0.0.1') return null;
    try {
      const response = await platform.fetch('/paint/models/status', {
        headers: modelHeaders,
        cache: 'no-store',
        signal,
      });
      if (signal?.aborted || !response.ok) void response.body?.cancel().catch(() => {});
      signal?.throwIfAborted();
      if (!response.ok) return null;
      /** @type {unknown} */
      const status = await response.json();
      signal?.throwIfAborted();
      if (!status || typeof status !== 'object') return null;
      const record = /** @type {Record<string, unknown>} */ (status);
      if (record.version !== 1 || !record.sizes || typeof record.sizes !== 'object' || Array.isArray(record.sizes)) {
        return null;
      }
      if (
        !Object.values(record.sizes).every((size) => typeof size === 'number' && Number.isFinite(size) && size >= 0)
      ) {
        return null;
      }
      return {
        version: 1,
        sizes: /** @type {Record<string, number>} */ (record.sizes),
        directory: typeof record.directory === 'string' ? record.directory : undefined,
      };
    } catch (error) {
      if (signal?.aborted) throw error;
      return null;
    }
  }
  return { detectModelStorage };
}
