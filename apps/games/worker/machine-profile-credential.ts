import { validToken } from './machine-member-capability.ts';

export const PROFILE_PATH = '/games/profile/kinetic';
export const PROFILE_COOKIE = 'kinetic_profile_v1';
export const SESSION_LIFETIME = 365 * 24 * 60 * 60 * 1000;
export const TRANSFER_LIFETIME = 10 * 60 * 1000;
export const PROFILE_SESSION_LIMIT = 8;
export const validProfileId = (value: unknown): value is string =>
  typeof value === 'string' && /^[a-f0-9]{32}$/.test(value);
export const newProfileId = () => crypto.randomUUID().replaceAll('-', '');

export type ProfileCredential = { profileId: string; token: string };
export function parseProfileCredential(value: unknown): ProfileCredential | undefined {
  if (typeof value !== 'string' || value.length !== 97) return;
  const [profileId, token] = value.split('.');
  if (validProfileId(profileId) && validToken(token)) return { profileId, token };
}

export function profileCookie(request: Request): ProfileCredential | null | undefined {
  const entries = (request.headers.get('Cookie') ?? '')
    .split(';')
    .map((entry) => entry.trim())
    .filter((entry) => entry.startsWith(PROFILE_COOKIE + '='));
  if (!entries.length) return;
  if (entries.length !== 1) return null;
  return parseProfileCredential(entries[0].slice(PROFILE_COOKIE.length + 1)) ?? null;
}

export function profileCookieHeader(credential?: ProfileCredential) {
  const value = credential ? credential.profileId + '.' + credential.token : '';
  if (credential && !parseProfileCredential(value)) throw Error('Invalid profile credential');
  const maxAge = credential ? SESSION_LIFETIME / 1000 : 0;
  return PROFILE_COOKIE + '=' + value + '; Path=/games/; HttpOnly; Secure; SameSite=Strict; Max-Age=' + maxAge;
}
