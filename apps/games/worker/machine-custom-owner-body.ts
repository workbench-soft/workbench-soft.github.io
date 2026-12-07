import { isMissionRecord } from '../src/shared/machine-custom-canonical.ts';
import { PRIVATE_MISSION_BYTES } from '../src/shared/machine-custom-draft-import.ts';

// Limit the stream, not just its untrusted Content-Length.
export async function readCustomOwnerBody(request: Request, maxBytes = PRIVATE_MISSION_BYTES) {
  if (!request.body || request.body.locked) throw Error('Missing JSON body');
  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: false });
  let length = 0;
  let raw = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > maxBytes) throw Error('Submission too large');
      raw += decoder.decode(value, { stream: true });
    }
    const value: unknown = JSON.parse(raw + decoder.decode());
    if (!isMissionRecord(value)) throw Error('Invalid JSON body');
    return value;
  } finally {
    await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}
