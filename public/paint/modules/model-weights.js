import { modelHeaders } from './model-config.js';
import { readCachedModel, readVerifiedModel } from './model-cache-entry.js';

export function createWeightStore(platform, io) {
  const { modelKey, modelUrl, openModelCache, verifyModel, downloadBytes } = io;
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
      const status = await response.json();
      signal?.throwIfAborted();
      return status.version === 1 && status.sizes ? status : null;
    } catch (error) {
      if (signal?.aborted) throw error;
      return null;
    }
  }
  /** @returns {Promise<ArrayBuffer>} */
  async function getModelBytes(id, model, disk, signal, progress = () => {}) {
    signal?.throwIfAborted();
    const cache = await openModelCache();
    signal?.throwIfAborted();
    const key = modelKey(model);
    const diskUrl = '/paint/models/' + id;
    if (disk) {
      const response = await platform.fetch(diskUrl, { headers: modelHeaders, cache: 'no-store', signal });
      if (response.ok) {
        const bytes = await readVerifiedModel(response, model, io, signal);
        signal?.throwIfAborted();
        if (bytes) return bytes;
      } else {
        void response.body?.cancel().catch(() => {});
        signal?.throwIfAborted();
        if (response.status !== 404) throw new Error('Could not read the shared model cache.');
      }
    }
    // Migrate an already downloaded browser model to the shared cache on demand.
    let bytes = await readCachedModel(cache, key, model, io, signal);
    signal?.throwIfAborted();
    if (bytes && !disk) return bytes;
    if (!cache && !disk) throw new Error('Browser storage is unavailable. Allow site storage to save AI models.');
    if (!bytes) {
      bytes = await downloadBytes(modelUrl(model), signal, progress);
      signal?.throwIfAborted();
      const verified = await verifyModel(bytes, model.hash);
      signal?.throwIfAborted();
      if (!verified) throw new Error('Neural model integrity check failed.');
    }
    signal?.throwIfAborted();
    if (disk) {
      const response = await platform.fetch(diskUrl, {
        method: 'PUT',
        headers: { ...modelHeaders, 'Content-Type': 'application/octet-stream' },
        body: bytes,
        signal,
      });
      void response.body?.cancel().catch(() => {});
      signal?.throwIfAborted();
      if (!response.ok) throw new Error('Could not save model to the shared disk cache.');
      await cache?.delete(key);
    } else {
      try {
        await cache.put(
          key,
          new Response(bytes, {
            headers: { 'Content-Type': 'application/octet-stream', 'Content-Length': String(bytes.byteLength) },
          }),
        );
      } catch {
        signal?.throwIfAborted();
        throw new Error('Could not save model. Free some browser storage and try again.');
      }
    }
    signal?.throwIfAborted();
    return bytes;
  }
  return { detectModelStorage, getModelBytes };
}
