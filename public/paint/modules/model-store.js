import { createModelIO } from './model-io.js';
import { createWeightStore } from './model-weights.js';
import { createRuntimeStore } from './model-runtime.js';

/**
 * Minimal browser services used by model storage; callers can supply test doubles.
 * @typedef {{
 *   fetch: (url: string, init?: RequestInit) => Promise<Response>,
 *   location: { hostname: string, origin: string },
 *   crypto: { subtle: { digest: (algorithm: string, data: ArrayBuffer) => Promise<ArrayBuffer> } },
 *   caches: { open: (name: string) => Promise<{
 *     match: (key: string) => Promise<Response | undefined>,
 *     put: (key: string, response: Response) => Promise<void>,
 *     delete: (key: string) => Promise<unknown>
 *   }> }
 * }} ModelPlatform
 * @param {ModelPlatform} [platform]
 */
export function createModelStore(platform = globalThis) {
  const io = createModelIO(platform);
  return { ...io, ...createWeightStore(platform, io), ...createRuntimeStore(platform, io) };
}
