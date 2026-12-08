import { runtimeBase, runtimeIntegrity } from './model-config.js';
import { readCachedModel } from './model-cache-entry.js';
import type {
  ModelIO,
  ModelPlatform,
  ModelProgress,
  RuntimeLoadOptions,
  RuntimeManifest,
} from './model-cache-types.js';

export function createRuntimeStore(platform: ModelPlatform, io: ModelIO, manifest: RuntimeManifest = runtimeIntegrity) {
  const { openModelCache, verifyModel, downloadBytes } = io;
  async function getRuntimeFiles(
    signal?: AbortSignal,
    progress: ModelProgress = () => {},
    options: RuntimeLoadOptions = {},
  ) {
    signal?.throwIfAborted();
    const cache = await openModelCache();
    signal?.throwIfAborted();
    if (options.requireCache && !cache) {
      throw new Error('Browser storage is unavailable. Allow site storage to save the neural runtime.');
    }
    const assets: Record<string, ArrayBuffer> = {};
    for (const [file, integrity] of Object.entries(manifest)) {
      const key = platform.location.origin + '/paint/runtime-cache/1.22.0/' + file;
      let bytes = await readCachedModel(cache, key, integrity, io, signal);
      signal?.throwIfAborted();
      if (!bytes) {
        bytes = await downloadBytes(
          runtimeBase + file,
          signal,
          (received) => progress(received, integrity.bytes),
          integrity.bytes,
        );
        signal?.throwIfAborted();
        const verified = bytes.byteLength === integrity.bytes && (await verifyModel(bytes, integrity.hash));
        signal?.throwIfAborted();
        if (!verified) throw new Error('Neural runtime integrity check failed: ' + file + '.');
        if (cache) {
          try {
            await cache.put(
              key,
              new Response(bytes, {
                headers: { 'Content-Length': String(bytes.byteLength), 'X-Paint-SHA256': integrity.hash },
              }),
            );
          } catch {
            signal?.throwIfAborted();
            throw new Error('Could not save the neural runtime. Free some browser storage and try again.');
          }
          signal?.throwIfAborted();
        }
      }
      assets[file] = bytes;
    }
    return assets;
  }
  return { getRuntimeFiles };
}
