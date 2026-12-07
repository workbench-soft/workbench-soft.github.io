const MAX_BYTES = 1024;

export async function readPrivateBody(request: Request): Promise<Record<string, unknown>> {
  if (!request.body || request.body.locked) return {};
  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: false });
  let size = 0;
  let raw = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) return {};
      raw += decoder.decode(value, { stream: true });
    }
    raw += decoder.decode();
    const value: unknown = JSON.parse(raw);
    if (value && typeof value === 'object' && !Array.isArray(value)) return value as Record<string, unknown>;
  } catch {
    // Reject malformed requests without changing room state.
  } finally {
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
  return {};
}
