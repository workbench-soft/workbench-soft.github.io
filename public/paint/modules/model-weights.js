import { modelHeaders } from './model-config.js';

export function createWeightStore(platform, io) {
  const { modelKey, modelUrl, openModelCache, verifyModel, downloadBytes } = io;
  async function detectModelStorage(signal) {
    if (platform.location.hostname !== '127.0.0.1') return null;
    try {
      const response = await platform.fetch('/paint/models/status', {
        headers: modelHeaders,
        cache: 'no-store',
        signal,
      });
      if (!response.ok) return null;
      const status = await response.json();
      return status.version === 1 && status.sizes ? status : null;
    } catch (error) {
      if (signal?.aborted) throw error;
      return null;
    }
  }
  async function getModelBytes(id, model, disk, signal, progress = () => {}) {
    const cache = await openModelCache();
    const key = modelKey(model);
    const diskUrl = '/paint/models/' + id;
    if (disk) {
      const response = await platform.fetch(diskUrl, { headers: modelHeaders, cache: 'no-store', signal });
      if (response.ok) {
        const bytes = await response.arrayBuffer();
        if (await verifyModel(bytes, model.hash)) return bytes;
      } else if (response.status !== 404) throw new Error('Could not read the shared model cache.');
    }
    // Migrate an already downloaded browser model to the shared cache on demand.
    let bytes;
    const stored = await cache?.match(key);
    if (stored) {
      const candidate = await stored.arrayBuffer();
      if (await verifyModel(candidate, model.hash)) {
        if (!disk) return candidate;
        bytes = candidate;
      } else await cache.delete(key);
    }
    if (!bytes) {
      bytes = await downloadBytes(modelUrl(model), signal, progress);
      if (!(await verifyModel(bytes, model.hash))) throw new Error('Neural model integrity check failed.');
    }
    if (signal?.aborted) throw new DOMException('Download cancelled.', 'AbortError');
    if (disk) {
      const response = await platform.fetch(diskUrl, {
        method: 'PUT',
        headers: { ...modelHeaders, 'Content-Type': 'application/octet-stream' },
        body: bytes,
        signal,
      });
      if (!response.ok) throw new Error('Could not save model to the shared disk cache.');
      await cache?.delete(key);
    } else {
      if (!cache) throw new Error('Browser storage is unavailable. Allow site storage to save AI models.');
      try {
        await cache.put(
          key,
          new Response(bytes, {
            headers: { 'Content-Type': 'application/octet-stream', 'Content-Length': String(bytes.byteLength) },
          }),
        );
      } catch {
        throw new Error('Could not save model. Free some browser storage and try again.');
      }
    }
    return bytes;
  }
  return { detectModelStorage, getModelBytes };
}
