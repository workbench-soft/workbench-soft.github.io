import { describe, expect, it } from 'vitest';
import { ProfileSessions } from './machine-profile-sessions.ts';
import { ProfileProgress } from './machine-profile-progress.ts';
import { profileResponse } from './machine-profile-http.ts';
import { routeProfile } from './machine-profile-router.ts';
import { PROFILE_COOKIE, PROFILE_PATH, profileCookie, profileCookieHeader } from './machine-profile-credential.ts';
import { TranslationStorage } from './machine-translate-fixture.ts';

const origin = 'https://games.example.test';
const id = 'a'.repeat(32);
function request(action: string, cookie?: string, site = origin, body?: object) {
  const headers = new Headers({ Origin: site });
  if (cookie) headers.set('Cookie', cookie);
  return new Request(origin + PROFILE_PATH + '/' + id + '/' + action, {
    method: 'POST',
    headers,
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
}

describe('Profile HTTP identity boundary', () => {
  it('returns credits only to the authenticated profile and refuses forged credit writes', async () => {
    const storage = new TranslationStorage();
    const sessions = new ProfileSessions(storage);
    const progress = new ProfileProgress(storage);
    const reply = (action: string, req: Request) => profileResponse(req, id, action, sessions, progress);
    const created = await reply('create', request('create'));
    expect(created.status).toBe(201);
    expect(await created.json()).toEqual({ profileId: id });
    const setCookie = created.headers.get('Set-Cookie')!;
    expect(setCookie).toContain('Path=/games/; HttpOnly; Secure; SameSite=Strict');
    const cookie = setCookie.split(';')[0];
    await progress.mergeEarned({ schemaVersion: 1, catalogVersion: 1, completed: [3] });
    const read = await reply('read', request('read', cookie));
    expect(read.headers.get('Cache-Control')).toBe('no-store');
    expect(await read.json()).toMatchObject({ profileId: id, credits: { completed: [3] } });
    expect((await reply('read', request('read'))).status).toBe(403);
    expect((await reply('read', request('read', cookie, 'https://other.test'))).status).toBe(403);
    expect((await reply('create', request('create', cookie))).status).toBe(409);
    expect((await reply('merge', request('merge', cookie, origin, { completed: [4] }))).status).toBe(404);
    expect((await progress.read()).completed).toEqual([3]);
    expect((await reply('sign-out', request('sign-out', cookie))).headers.get('Set-Cookie')).toContain('Max-Age=0');
    expect((await reply('read', request('read', cookie))).status).toBe(403);
  });

  it('rejects duplicate, malformed and mismatched profile cookies', async () => {
    const token = 'b'.repeat(64);
    const cookie = profileCookieHeader({ profileId: id, token }).split(';')[0];
    expect(profileCookie(request('read', cookie))).toEqual({ profileId: id, token });
    expect(profileCookie(request('read', cookie + '; ' + cookie))).toBeNull();
    expect(profileCookie(request('read', PROFILE_COOKIE + '=not-a-token'))).toBeNull();
    const storage = new TranslationStorage();
    const sessions = new ProfileSessions(storage);
    const actual = (await sessions.create())!;
    const other = profileCookieHeader({ profileId: 'c'.repeat(32), token: actual }).split(';')[0];
    const response = await profileResponse(request('read', other), id, 'read', sessions, new ProfileProgress(storage));
    expect(response.status).toBe(403);
  });
});

it('routes only explicit actions, forwards no unrelated cookies and denies cross-origin requests', async () => {
  const requests: Request[] = [];
  const binding = {
    idFromName: (name: string) => name,
    get: (name: string) => ({
      fetch: async (req: Request) => {
        requests.push(req);
        return Response.json({ name });
      },
    }),
  } as unknown as DurableObjectNamespace;
  const token = 'b'.repeat(64);
  const cookie = PROFILE_COOKIE + '=' + id + '.' + token;
  const route = (action: string, headers: Record<string, string>, body?: object) =>
    routeProfile(
      new Request(origin + PROFILE_PATH + '/' + action, {
        method: 'POST',
        headers,
        ...(body ? { body: JSON.stringify(body) } : {}),
      }),
      binding,
    );
  expect((await route(id + '/create', { Origin: origin })).status).toBe(404);
  expect((await route('create', { Origin: 'https://foreign.test' })).status).toBe(403);
  const signedOut = await route('read', { Origin: origin }, { profileId: id });
  expect(signedOut.status).toBe(200);
  expect(await signedOut.json()).toEqual({ profileId: null });
  const stale = await route('revoke-others', { Origin: origin, Cookie: cookie }, { expectedProfileId: 'c'.repeat(32) });
  expect(stale.status).toBe(409);
  expect((await route('create', { Origin: origin, Cookie: cookie })).status).toBe(409);
  expect(requests).toHaveLength(0);
  await route('read', { Origin: origin, Cookie: 'other=private; ' + cookie });
  expect(requests[0].headers.get('Cookie')).toBe(cookie);
  expect(new URL(requests[0].url).pathname).toBe(PROFILE_PATH + '/' + id + '/read');
  await route('redeem', { Origin: origin }, { code: id + '.' + token, profileId: 'c'.repeat(32) });
  expect(new URL(requests[1].url).pathname).toBe(PROFILE_PATH + '/' + id + '/redeem');
  expect(await requests[1].json()).toEqual({ secret: token });
});
