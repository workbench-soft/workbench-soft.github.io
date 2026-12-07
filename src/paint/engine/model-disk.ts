import { modelHeaders } from './model-config.js';
import type { ModelDiskStorage, ModelPlatform } from './model-cache-types.js';

export function createDiskStore(platform: ModelPlatform) {
  async function detectModelStorage(signal?: AbortSignal): Promise<ModelDiskStorage | null> {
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
      const status: unknown = await response.json();
      signal?.throwIfAborted();
      if (!status || typeof status !== 'object') return null;
      const record = status as Record<string, unknown>;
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
        sizes: record.sizes as Record<string, number>,
        directory: typeof record.directory === 'string' ? record.directory : undefined,
      };
    } catch (error) {
      if (signal?.aborted) throw error;
      return null;
    }
  }
  return { detectModelStorage };
}
