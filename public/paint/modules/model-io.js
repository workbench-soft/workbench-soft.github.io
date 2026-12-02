import { modelCacheName } from './model-config.js';

export function createModelIO(platform) {
  function modelKey(model) {
    return platform.location.origin + '/paint/model-cache/' + model.hash + '.onnx';
  }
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
  async function verifyModel(bytes, hash) {
    if (!bytes.byteLength || bytes.byteLength > 80 * 1024 * 1024) return false;
    const digest = await platform.crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('') === hash;
  }
  async function downloadBytes(url, signal, progress, maxBytes = 80 * 1024 * 1024) {
    const timeout = AbortSignal.timeout(180000);
    const downloadSignal = signal ? AbortSignal.any([signal, timeout]) : timeout;
    const response = await platform.fetch(url, { cache: 'no-store', credentials: 'omit', signal: downloadSignal });
    if (!response.ok) throw new Error('Download failed (HTTP ' + response.status + ').');
    const total = Number(response.headers.get('content-length')) || 0;
    if (total > maxBytes) throw new Error('Download exceeds the size limit.');
    if (!response.body) {
      const bytes = await response.arrayBuffer();
      if (bytes.byteLength > maxBytes) throw new Error('Download exceeds the size limit.');
      progress(bytes.byteLength, total);
      return bytes;
    }
    const reader = response.body.getReader();
    const chunks = [];
    let size = 0;
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > maxBytes) throw new Error('Download exceeds the size limit.');
        chunks.push(value);
        progress(size, total);
      }
    } catch (error) {
      await reader.cancel().catch(() => {});
      throw error;
    } finally {
      reader.releaseLock();
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return bytes.buffer;
  }
  return { modelKey, modelUrl, openModelCache, verifyModel, downloadBytes };
}
