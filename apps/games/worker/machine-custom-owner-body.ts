import { isMissionRecord } from '../src/shared/machine-custom-canonical.ts';
import { PRIVATE_MISSION_BYTES } from '../src/shared/machine-custom-draft-import.ts';

export const CUSTOM_BODY_TIMEOUT_MS = 10_000;

// Bound both bytes and total read time. Cancel without awaiting the producer:
// a malicious or failed stream may never settle its cancellation promise.
export async function readCustomOwnerBody(request: Request, maxBytes = PRIVATE_MISSION_BYTES) {
  if (!request.body || request.body.locked) throw Error('Missing JSON body');
  request.signal.throwIfAborted();
  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: false });
  let length = 0;
  let raw = '';
  let stopped = false;
  function stop() {
    stopped = true;
    void reader.cancel().catch(() => undefined);
  }
  const timer = setTimeout(stop, CUSTOM_BODY_TIMEOUT_MS);
  request.signal.addEventListener('abort', stop, { once: true });
  try {
    while (!stopped) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > maxBytes) throw Error('Submission too large');
      raw += decoder.decode(value, { stream: true });
    }
    request.signal.throwIfAborted();
    if (stopped) throw Error('Submission read timed out');
    const value: unknown = JSON.parse(raw + decoder.decode());
    if (!isMissionRecord(value)) throw Error('Invalid JSON body');
    return value;
  } finally {
    clearTimeout(timer);
    request.signal.removeEventListener('abort', stop);
    void reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}
