import { describe, expect, it, vi } from 'vitest';
import { admitProfileIngress, protectedProfileRoute, type ProfileIngressEnv } from './machine-profile-ingress.ts';
import { creationSource } from './machine-profile-creation-source.ts';
import { PROFILE_PATH } from './machine-profile-credential.ts';

const origin = 'https://games.example.test';
const secret = 'a'.repeat(64);
const room = '/games/ws/machine-private/' + 'b'.repeat(24);
const enabled = { PROFILE_API_ENABLED: '1', PROFILE_ERASURE_ENABLED: '1' };
function request(path = PROFILE_PATH + '/read', ip = '192.0.2.1', site = origin, method = 'POST') {
  return new Request(origin + path, {
    method,
    headers: { Origin: site, 'CF-Connecting-IP': ip, Cookie: 'kinetic_profile_v1=' + 'c'.repeat(97) },
  });
}
function fixture() {
  type Limit = (input: { key: string }) => Promise<{ success: boolean }>;
  const source = vi.fn<Limit>(async () => ({ success: true }));
  const location = vi.fn<Limit>(async () => ({ success: true }));
  const env: ProfileIngressEnv = {
    ...enabled,
    PROFILE_CREATION_ADMISSION_SECRET: secret,
    PROFILE_SOURCE_LIMIT: { limit: source },
    PROFILE_LOCATION_LIMIT: { limit: location },
  };
  return { env, source, location };
}

describe('Profile ingress admission', () => {
  it('covers enabled profile and workshop routes without affecting disabled probes or unrelated traffic', () => {
    const paths = ['create', 'redeem', 'read', 'transfer', 'sign-out', 'revoke-others', 'delete'];
    for (const action of paths) expect(protectedProfileRoute(PROFILE_PATH + '/' + action, enabled)).toBe(true);
    for (const action of ['profile-link', 'profile-unlink']) {
      expect(protectedProfileRoute(room + '/' + action, enabled)).toBe(true);
      expect(protectedProfileRoute(room.replace('-private', '') + '/' + action, enabled)).toBe(true);
    }
    expect(protectedProfileRoute(PROFILE_PATH + '/delete', { PROFILE_API_ENABLED: '1' })).toBe(false);
    expect(protectedProfileRoute(PROFILE_PATH + '/read', {})).toBe(false);
    expect(protectedProfileRoute(room + '/credits', enabled)).toBe(false);
    expect(protectedProfileRoute('/games/kinetic/', enabled)).toBe(false);
    const custom = { ...enabled, CUSTOM_PUBLICATION_ENABLED: '1' };
    expect(protectedProfileRoute(PROFILE_PATH + '/custom-submit', enabled)).toBe(false);
    expect(protectedProfileRoute(PROFILE_PATH + '/custom-shared-read', custom)).toBe(true);
    expect(protectedProfileRoute(PROFILE_PATH + '/community-list', custom)).toBe(false);
    const community = { ...custom, COMMUNITY_API_ENABLED: '1' };
    expect(protectedProfileRoute(PROFILE_PATH + '/community-list', community)).toBe(true);
  });

  it('uses a normalized, domain-separated source key and a shared location key across actions', async () => {
    const { env, source, location } = fixture();
    const first = request(PROFILE_PATH + '/redeem', '2001:db8:1:2::1');
    expect(await admitProfileIngress(first, env)).toBeUndefined();
    expect(await admitProfileIngress(request(room + '/profile-link', '2001:db8:1:2::9'), env)).toBeUndefined();
    const key = source.mock.calls[0][0].key;
    expect(key).toMatch(/^[a-f0-9]{64}$/);
    expect(key).not.toBe(await creationSource(first, secret));
    expect(source.mock.calls[1][0].key).toBe(key);
    expect(location.mock.calls).toEqual([
      [{ key: 'kinetic-profile-ingress-v1' }],
      [{ key: 'kinetic-profile-ingress-v1' }],
    ]);
  });

  it('fails closed and avoids spending location allowance for denied sources', async () => {
    const { env, source, location } = fixture();
    expect(await admitProfileIngress(request(), {})).toBeUndefined();
    expect((await admitProfileIngress(request(undefined, undefined, 'https://other.test'), env))?.status).toBe(403);
    expect((await admitProfileIngress(request(undefined, undefined, origin, 'GET'), env))?.status).toBe(403);
    expect((await admitProfileIngress(request(), { ...env, PROFILE_SOURCE_LIMIT: undefined }))?.status).toBe(503);
    const missingSecret = { ...env, PROFILE_CREATION_ADMISSION_SECRET: undefined };
    expect((await admitProfileIngress(request(), missingSecret))?.status).toBe(503);
    expect(source).not.toHaveBeenCalled();
    source.mockResolvedValueOnce({ success: false });
    const limited = await admitProfileIngress(request(), env);
    expect(limited?.status).toBe(429);
    expect(limited?.headers.get('Retry-After')).toBe('60');
    expect(limited?.headers.get('Cache-Control')).toBe('no-store');
    expect(location).not.toHaveBeenCalled();
    location.mockResolvedValueOnce({ success: false });
    expect((await admitProfileIngress(request(), env))?.status).toBe(429);
    source.mockRejectedValueOnce(Error('unavailable'));
    expect((await admitProfileIngress(request(), env))?.status).toBe(503);
  });
});
