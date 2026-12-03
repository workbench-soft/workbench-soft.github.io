const MAX_BYTES = 256 * 1024;

export async function readForkBody(request: Request): Promise<unknown> {
  if (!request.body) throw new Error('Missing blueprint');
  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: false });
  let size = 0;
  let raw = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) throw new Error('Blueprint too large');
      raw += decoder.decode(value, { stream: true });
    }
    raw += decoder.decode();
    return JSON.parse(raw);
  } finally {
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}
