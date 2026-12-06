import { hash, same } from './crypto.ts';
import { fail } from './http.ts';
import type { Session } from './types.ts';
export function cookieName(id: string) {
  return `__Host-wb-${id}`;
}
export function cookieValue(request: Request, id: string) {
  const prefix = `${cookieName(id)}=`;
  const values = (request.headers.get('Cookie') ?? '')
    .split(';')
    .map((value) => value.trim())
    .filter((value) => value.startsWith(prefix));
  return values.length === 1 ? values[0].slice(prefix.length) : '';
}
export function cookie(id: string, secret: string, maxAge = 900) {
  return `${cookieName(id)}=${secret}; Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}`;
}
export async function browserProof(request: Request, session: Session) {
  const value = cookieValue(request, session.id);
  if (!/^[A-Za-z0-9_-]{43}$/.test(value) || !session.browserHash || !same(await hash(value), session.browserHash)) {
    fail(403, 'Open the sign-in link from the installer on this computer.');
  }
  return value;
}
export async function clientProofHash(request: Request, expected: string) {
  const bearer = request.headers.get('Authorization') ?? '';
  if (!/^Bearer [A-Za-z0-9_-]{43}$/.test(bearer) || !same(await hash(bearer.slice(7)), expected)) {
    fail(403, 'Invalid enrollment proof. Run the installer again.');
  }
}
export async function clientProof(request: Request, session: Session) {
  await clientProofHash(request, session.clientSecretHash);
}
