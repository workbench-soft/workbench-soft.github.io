import { isNative } from '../game/platform.ts';

export function guestProfilePost(request: typeof fetch) {
  return async (path: string, body?: object) => {
    // Native bundles use a local origin; secure native profile identity is not implemented.
    if (isNative()) return new Response(null, { status: 404 });
    return request(path, {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
      ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
    });
  };
}
