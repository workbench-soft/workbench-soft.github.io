import { fail, object, RoomError } from './errors';

export const roomPattern = /^[a-f0-9]{32}$/;
export const tokenPattern = /^[a-f0-9]{64}$/;
export const idPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
export function hex(bytes: Uint8Array) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}
export function token() {
  return hex(crypto.getRandomValues(new Uint8Array(32)));
}
export async function hash(value: string | Uint8Array) {
  return hex(
    new Uint8Array(
      await crypto.subtle.digest('SHA-256', typeof value === 'string' ? new TextEncoder().encode(value) : value),
    ),
  );
}
export function base64(bytes: Uint8Array) {
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 8192)
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192));
  return btoa(binary);
}
export function decode(value: unknown, max: number) {
  if (typeof value !== 'string' || value.length > Math.ceil(max / 3) * 4 || value.length % 4 !== 0)
    fail(413, 'invalid-update-size');
  // A repeated-group regexp can exhaust V8's stack on a valid multi-megabyte
  // packet. Scan the alphabet once and validate the bounded padding separately.
  const padding = value.endsWith('==') ? 2 : value.endsWith('=') ? 1 : 0;
  if (/[^A-Za-z0-9+/]/.test(padding ? value.slice(0, -padding) : value)) fail(413, 'invalid-update-size');
  const raw = atob(value);
  if (!raw.length || raw.length > max) fail(413, 'invalid-update-size');
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}
export async function bodyBytes(request: Request, maximum: number, timeoutMs = 15_000) {
  const declared = request.headers.get('Content-Length');
  if (declared && (!/^\d+$/.test(declared) || Number(declared) > maximum)) fail(413, 'body-too-large');
  const reader = request.body?.getReader();
  if (!reader) return new Uint8Array();
  const chunks: Uint8Array[] = [];
  let total = 0;
  let timer: ReturnType<typeof setTimeout>;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new RoomError(408, 'body-timeout'));
      void reader.cancel().catch(() => {});
    }, timeoutMs);
  });
  try {
    while (true) {
      const { done, value } = await Promise.race([reader.read(), deadline]);
      if (done) break;
      total += value.byteLength;
      if (total > maximum) {
        void reader.cancel().catch(() => {});
        fail(413, 'body-too-large');
      }
      chunks.push(value);
    }
  } finally {
    clearTimeout(timer!);
    reader.releaseLock();
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  return bytes;
}
export async function jsonBody(request: Request, maximum = 4096) {
  if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') fail(415, 'expected-json');
  try {
    return object(
      JSON.parse(new TextDecoder('utf-8', { fatal: true, ignoreBOM: false }).decode(await bodyBytes(request, maximum))),
    );
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof TypeError) fail(400, 'invalid-json');
    throw error;
  }
}
