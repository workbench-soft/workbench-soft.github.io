import { describe, expect, it, vi } from 'vitest';
import { BEARER_MODE, CREDENTIAL_HEADER, withBearerProfile } from './machine-profile-bearer.ts';
import { PROFILE_PATH, profileCookieHeader } from './machine-profile-credential.ts';

const SITE = 'https://games.example';
const credential = { profileId: 'a'.repeat(32), token: 'b'.repeat(64) };
const value = credential.profileId + '.' + credential.token;
const native = (action: string, extra: Record<string, string> = {}) =>
  new Request(SITE + PROFILE_PATH + '/' + action, {
    method: 'POST',
    headers: { [BEARER_MODE]: 'bearer', ...extra },
  });
const issue = async () =>
  new Response('{}', {
    headers: [
      ['Set-Cookie', profileCookieHeader(credential)],
      ['Set-Cookie', 'other=1'],
    ],
  });
const echo = vi.fn<(request: Request) => Promise<Response>>(async () => new Response(null, { status: 204 }));

describe('Native bearer profile adapter', () => {
  it('passes browser requests through untouched', async () => {
    const request = new Request(SITE + PROFILE_PATH + '/read', { method: 'POST', headers: { Origin: SITE } });
    await withBearerProfile(request, echo);
    expect(echo).toHaveBeenLastCalledWith(request);
  });

  it('rewrites a bearer credential into the profile cookie with a same-site origin', async () => {
    await withBearerProfile(native('read', { Authorization: 'Bearer ' + value }), echo);
    const forwarded = echo.mock.lastCall![0];
    expect(forwarded.headers.get('Cookie')).toBe('kinetic_profile_v1=' + value);
    expect(forwarded.headers.get('Origin')).toBe(SITE);
    expect(forwarded.headers.has('Authorization')).toBe(false);
    expect(forwarded.headers.has(BEARER_MODE)).toBe(false);
  });

  it('sends a signed-out native request without a cookie', async () => {
    await withBearerProfile(native('create', { Origin: 'capacitor://localhost' }), echo);
    expect(echo.mock.lastCall![0].headers.has('Cookie')).toBe(false);
  });

  it('refuses invalid credentials, cookies, browser origins, other routes and modes', async () => {
    const calls = echo.mock.calls.length;
    const statuses = await Promise.all(
      [
        native('read', { Authorization: 'Bearer nope' }),
        native('read', { Authorization: value }),
        native('read', { Cookie: 'kinetic_profile_v1=' + value }),
        native('read', { Origin: 'https://evil.example' }),
        native('custom-read'),
        new Request(SITE + '/games/ws/machine/' + 'c'.repeat(24) + '/profile-link', {
          method: 'POST',
          headers: { [BEARER_MODE]: 'bearer' },
        }),
        new Request(SITE + PROFILE_PATH + '/read', { method: 'POST', headers: { [BEARER_MODE]: 'cookie' } }),
      ].map(async (request) => (await withBearerProfile(request, echo)).status),
    );
    expect(statuses).toEqual([401, 401, 403, 403, 404, 404, 400]);
    expect(echo.mock.calls.length).toBe(calls);
  });

  it('returns the new credential as a header instead of a cookie and clears it on sign-out', async () => {
    const issued = await withBearerProfile(native('create'), issue);
    expect(issued.headers.get(CREDENTIAL_HEADER)).toBe(value);
    expect(issued.headers.getSetCookie()).toEqual(['other=1']);
    expect(issued.headers.get('Cache-Control')).toBe('no-store');
    const cleared = await withBearerProfile(
      native('sign-out', { Authorization: 'Bearer ' + value }),
      async () => new Response(null, { status: 204, headers: { 'Set-Cookie': profileCookieHeader() } }),
    );
    expect(cleared.headers.get(CREDENTIAL_HEADER)).toBe('');
    expect(cleared.headers.getSetCookie()).toEqual([]);
  });
});
