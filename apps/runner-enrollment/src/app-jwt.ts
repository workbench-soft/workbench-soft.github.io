import { base64url } from './crypto.ts';
import { fail } from './http.ts';
import type { Env } from './types.ts';
const encoder = new TextEncoder();
function der(tag: number, bytes: Uint8Array): Uint8Array {
  let length = bytes.length;
  const parts: number[] = [];
  while (length) {
    parts.unshift(length & 255);
    length >>= 8;
  }
  const header = bytes.length < 128 ? [tag, bytes.length] : [tag, 128 | parts.length, ...parts];
  return new Uint8Array([...header, ...bytes]);
}
export function pkcs8(pem: string) {
  const rsa = pem.includes('BEGIN RSA PRIVATE KEY');
  const encoded = pem.replace(/-----[^-]+-----/g, '').replace(/\s/g, '');
  const bytes = Uint8Array.from(atob(encoded), (char) => char.charCodeAt(0));
  if (!rsa) return bytes;
  const algorithm = [48, 13, 6, 9, 42, 134, 72, 134, 247, 13, 1, 1, 1, 5, 0];
  return der(48, new Uint8Array([2, 1, 0, ...algorithm, ...der(4, bytes)]));
}
export function configured(env: Env) {
  return Boolean(
    env.GITHUB_APP_ID &&
    /^\d+$/.test(env.GITHUB_APP_ID) &&
    env.GITHUB_CLIENT_ID &&
    env.GITHUB_CLIENT_SECRET &&
    env.GITHUB_APP_PRIVATE_KEY?.includes('PRIVATE KEY-----'),
  );
}
export async function appJwt(env: Env) {
  if (!configured(env)) fail(503, 'Runner enrollment has not been activated by Workbench Soft yet.');
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(encoder.encode(JSON.stringify({ alg: 'RS256', typ: 'JWT' })));
  const payload = base64url(encoder.encode(JSON.stringify({ iss: env.GITHUB_APP_ID, iat: now - 60, exp: now + 540 })));
  const key = await crypto.subtle.importKey(
    'pkcs8',
    pkcs8(env.GITHUB_APP_PRIVATE_KEY!),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const unsigned = `${header}.${payload}`;
  const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, encoder.encode(unsigned));
  return `${unsigned}.${base64url(new Uint8Array(signature))}`;
}
