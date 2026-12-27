import { nativeMember } from './machine-native-member.ts';

const COOKIE = 'kinetic_member_v1';
const ROOM_PATH = /^\/games\/ws\/machine(?:-private)?\/[a-f0-9]{24}$/;
const TOKEN = /^[a-f0-9]{64}$/;

export function membershipOrigin(request: Request): boolean {
  return request.headers.get('Origin') === new URL(request.url).origin || !!nativeMember(request);
}

export function memberCookie(request: Request): string | undefined {
  const native = nativeMember(request);
  if (native) return native.token;
  const matches = (request.headers.get('Cookie') ?? '')
    .split(';')
    .map((value) => value.trim())
    .filter((value) => value.startsWith(COOKIE + '='));
  if (!matches.length) return;
  if (matches.length !== 1) return '';
  const token = matches[0].slice(COOKIE.length + 1);
  return TOKEN.test(token) ? token : '';
}

export function memberCookieHeader(roomPath: string, token: string): string {
  if (!ROOM_PATH.test(roomPath) || !TOKEN.test(token)) throw new Error('Invalid membership cookie');
  const scope = COOKIE + '=' + token + '; Path=' + roomPath;
  return scope + '; HttpOnly; Secure; SameSite=Strict; Max-Age=31536000';
}

export function issueMember(headers: Headers, request: Request, path: string, token: string) {
  if (nativeMember(request)) headers.set('x-kinetic-member', token);
  else headers.set('set-cookie', memberCookieHeader(path, token));
}
