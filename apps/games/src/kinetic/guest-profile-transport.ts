import { isNative } from '../game/platform.ts';
import { nativeProfilePost } from './native-profile-transport.ts';

export function guestProfilePost(request: typeof fetch) {
  return async (path: string, body?: object) => {
    // Native bundles use a local origin, so they send a Keystore/Keychain bearer credential instead.
    if (isNative()) return nativeProfilePost(path, body);
    return request(path, {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
      ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
    });
  };
}
