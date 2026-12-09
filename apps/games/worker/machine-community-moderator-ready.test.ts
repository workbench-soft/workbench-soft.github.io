import { describe, expect, it, vi } from 'vitest';
import { MODERATOR_READY_PATH, type CommunityEnv } from './machine-community-path.ts';
import { moderatorReadiness } from './machine-community-moderator-ready.ts';
import { protectedProfileRoute } from './machine-profile-ingress.ts';

const origin = 'https://games.example.test';
const moderator = 'a'.repeat(32);
const other = 'b'.repeat(32);
const token = 'c'.repeat(64);
const env: CommunityEnv = {
  PROFILE_API_ENABLED: '1',
  PROFILE_ERASURE_ENABLED: '1',
  CUSTOM_PUBLICATION_ENABLED: '1',
  COMMUNITY_API_ENABLED: '0',
  COMMUNITY_MODERATOR_PROFILE_ID: moderator,
};

function request(id?: string, expected = moderator, site = origin) {
  return new Request(origin + MODERATOR_READY_PATH, {
    method: 'POST',
    headers: {
      Origin: site,
      'Content-Type': 'application/json',
      ...(id ? { Cookie: 'kinetic_profile_v1=' + id + '.' + token } : {}),
    },
    body: JSON.stringify({ expectedProfileId: expected }),
  });
}

function fixture() {
  const authorize = vi.fn<(request: Request) => Promise<Response>>(async () => new Response(null, { status: 204 }));
  const resolve = vi.fn<(id: string) => string>((id) => id);
  const binding = {
    idFromName: resolve,
    get: () => ({ fetch: authorize }),
  } as unknown as DurableObjectNamespace;
  return { binding, authorize, resolve };
}

describe('Disabled-state moderator readiness', () => {
  it('authenticates only the configured profile and returns no identity or catalog data', async () => {
    const { binding, authorize, resolve } = fixture();
    const response = await moderatorReadiness(request(moderator), binding, env);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ready: true });
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(response.headers.get('Referrer-Policy')).toBe('no-referrer');
    expect(response.headers.get('Set-Cookie')).toBeNull();
    expect(resolve.mock.calls).toEqual([[moderator]]);
    expect(authorize.mock.calls[0][0].url).toBe('https://kinetic-profile.internal/authorize');
    expect(protectedProfileRoute(MODERATOR_READY_PATH, env)).toBe(true);
  });

  it('denies anonymous, wrong, stale and foreign-origin requests before resolving storage', async () => {
    const { binding, authorize, resolve } = fixture();
    for (const input of [
      request(),
      request(other),
      request(moderator, other),
      request(moderator, moderator, 'https://other.test'),
    ])
      expect((await moderatorReadiness(input, binding, env)).status).toBe(404);
    expect(resolve).not.toHaveBeenCalled();
    expect(authorize).not.toHaveBeenCalled();
  });

  it('denies revoked sessions and remains closed outside the explicit readiness state', async () => {
    const { binding, authorize, resolve } = fixture();
    authorize.mockResolvedValueOnce(new Response(null, { status: 403 }));
    expect((await moderatorReadiness(request(moderator), binding, env)).status).toBe(404);
    resolve.mockClear();
    for (const changed of [
      { ...env, COMMUNITY_MODERATOR_PROFILE_ID: undefined },
      { ...env, COMMUNITY_MODERATOR_PROFILE_ID: 'invalid' },
      { ...env, COMMUNITY_API_ENABLED: '1' },
      { ...env, PROFILE_API_ENABLED: '0' },
      { ...env, PROFILE_ERASURE_ENABLED: '0' },
      { ...env, CUSTOM_PUBLICATION_ENABLED: '0' },
    ]) {
      expect((await moderatorReadiness(request(moderator), binding, changed)).status).toBe(404);
      expect(protectedProfileRoute(MODERATOR_READY_PATH, changed)).toBe(false);
    }
    expect(resolve).not.toHaveBeenCalled();
  });
});
