import { CapacitorHttp, type HttpOptions, type HttpResponse } from '@capacitor/core';
import { SITE_URL } from '../game/platform.ts';
import { nativeCredential, type CredentialStore } from './native-profile-credential.ts';

const PROFILE_ROOT = '/games/profile/kinetic/';
const CREDENTIAL_HEADER = 'kinetic-profile-credential';
const EMPTY = new Set([204, 205, 304]);
type NativeHttp = { request(options: HttpOptions): Promise<HttpResponse> };
const unavailable = () => new Response(null, { status: 404 });

function header(headers: Record<string, string> | undefined, name: string) {
  const key = Object.keys(headers ?? {}).find((entry) => entry.toLowerCase() === name);
  return key === undefined ? undefined : headers![key];
}

// Native apps send the Keystore/Keychain credential as a bearer token over native HTTP.
// Room actions stay web-only: native rooms join with anonymous sockets.
export async function nativeProfilePost(
  path: string,
  body?: object,
  http: NativeHttp = CapacitorHttp,
  store: CredentialStore = nativeCredential,
): Promise<Response> {
  if (!path.startsWith(PROFILE_ROOT)) return unavailable();
  let credential: string | null;
  try {
    credential = await store.read();
  } catch {
    return unavailable();
  }
  const reply = await http.request({
    url: SITE_URL + path,
    method: 'POST',
    headers: {
      'X-Kinetic-Credential': 'bearer',
      ...(credential ? { Authorization: 'Bearer ' + credential } : {}),
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body ? { data: body } : {}),
    responseType: 'text',
    connectTimeout: 10000,
    readTimeout: 10000,
  });
  const issued = header(reply.headers, CREDENTIAL_HEADER);
  if (issued === '') await store.clear();
  else if (issued !== undefined) await store.write(issued);
  const text = typeof reply.data === 'string' ? reply.data : JSON.stringify(reply.data ?? null);
  return new Response(EMPTY.has(reply.status) ? null : text, {
    status: reply.status,
    headers: { 'Content-Type': header(reply.headers, 'content-type') ?? 'text/plain' },
  });
}
