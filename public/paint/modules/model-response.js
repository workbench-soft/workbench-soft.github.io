/**
 * @param {Response} response
 * @param {AbortSignal} [signal]
 * @param {(bytes: number, total: number) => void} [progress]
 * @param {number} [maxBytes]
 */
export async function readModelResponse(response, signal, progress = () => {}, maxBytes = 80 * 1024 * 1024) {
  const length = Number(response.headers.get('content-length'));
  const total = Number.isFinite(length) && length > 0 ? length : 0;
  const encoding = response.headers.get('content-encoding')?.trim().toLowerCase();
  // Fetch decodes the body, while Content-Length may describe compressed transfer bytes.
  const progressTotal = encoding && encoding !== 'identity' ? 0 : total;
  try {
    signal?.throwIfAborted();
    if (!response.ok) throw new Error('Download failed (HTTP ' + response.status + ').');
    if (total > maxBytes) throw new Error('Download exceeds the size limit.');
    if (!response.body) {
      const bytes = await response.arrayBuffer();
      signal?.throwIfAborted();
      if (bytes.byteLength > maxBytes) throw new Error('Download exceeds the size limit.');
      progress(bytes.byteLength, bytes.byteLength > progressTotal ? 0 : progressTotal);
      signal?.throwIfAborted();
      return bytes;
    }
  } catch (error) {
    // A cached Response clone is a tee branch: cancellation can await an unread sibling.
    void response.body?.cancel().catch(() => {});
    throw error;
  }
  const reader = response.body.getReader();
  const chunks = [];
  let size = 0;
  const cancel = () => void reader.cancel(signal?.reason).catch(() => {});
  signal?.addEventListener('abort', cancel, { once: true });
  try {
    for (;;) {
      signal?.throwIfAborted();
      const { done, value } = await reader.read();
      signal?.throwIfAborted();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) throw new Error('Download exceeds the size limit.');
      chunks.push(value);
      progress(size, size > progressTotal ? 0 : progressTotal);
    }
  } catch (error) {
    void reader.cancel().catch(() => {});
    throw error;
  } finally {
    signal?.removeEventListener('abort', cancel);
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
