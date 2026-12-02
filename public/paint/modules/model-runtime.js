import { runtimeBase, runtimeFiles } from './model-config.js';

export function createRuntimeStore(platform, io) {
  const { openModelCache, verifyModel, downloadBytes } = io;
  async function getRuntimeFiles(signal, progress = () => {}) {
    const cache = await openModelCache();
    /** @type {Record<string, ArrayBuffer>} */
    const assets = {};
    for (const file of runtimeFiles) {
      const url = runtimeBase + file;
      const key = platform.location.origin + '/paint/runtime-cache/1.22.0/' + file;
      const cached = await cache?.match(key);
      let bytes;
      let cacheHit = false;
      if (cached) {
        const candidate = await cached.arrayBuffer();
        const hash = cached.headers.get('X-Paint-SHA256');
        if (hash && (await verifyModel(candidate, hash))) {
          bytes = candidate;
          cacheHit = true;
        } else await cache.delete(key);
      }
      if (!bytes) {
        bytes = await downloadBytes(url, signal, progress);
        if (!bytes.byteLength) throw new Error('Empty neural runtime file.');
        if (signal?.aborted) throw new DOMException('Download cancelled.', 'AbortError');
      }
      if (signal?.aborted) throw new DOMException('Download cancelled.', 'AbortError');
      if (!cacheHit && cache) {
        try {
          const digest = await platform.crypto.subtle.digest('SHA-256', bytes);
          const checksum = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
          await cache.put(
            key,
            new Response(bytes, {
              headers: { 'Content-Length': String(bytes.byteLength), 'X-Paint-SHA256': checksum },
            }),
          );
        } catch {
          throw new Error('Could not save the neural runtime. Free some browser storage and try again.');
        }
      }
      assets[file] = bytes;
    }
    return assets;
  }
  return { getRuntimeFiles };
}
