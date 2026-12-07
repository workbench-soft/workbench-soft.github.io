import { describe, expect, it } from 'vitest';
import { disabledProfileResponse } from './machine-profile-router.ts';
import { PROFILE_PATH } from './machine-profile-credential.ts';

const origin = 'https://games.example.test';
function request(path: string, method = 'POST', site = origin) {
  return new Request(origin + path, { method, headers: { Origin: site } });
}

describe('Disabled guest profile service', () => {
  it('reports availability without disclosing credentials or touching profile storage', async () => {
    const response = disabledProfileResponse(request(PROFILE_PATH + '/read'));
    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(response.headers.get('Set-Cookie')).toBeNull();
    expect(await response.json()).toEqual({ disabled: true });
  });

  it('keeps all other operations and foreign-origin probes disabled', () => {
    for (const action of ['create', 'redeem', 'transfer', 'sign-out', 'revoke-others', 'unknown']) {
      expect(disabledProfileResponse(request(PROFILE_PATH + '/' + action)).status).toBe(404);
    }
    expect(disabledProfileResponse(request(PROFILE_PATH + '/read', 'GET')).status).toBe(404);
    expect(disabledProfileResponse(request(PROFILE_PATH + '/read', 'POST', 'https://other.test')).status).toBe(404);
    expect(disabledProfileResponse(request('/games/ws/machine/' + 'a'.repeat(24) + '/profile-link')).status).toBe(404);
    expect(
      disabledProfileResponse(request('/games/ws/machine-private/' + 'a'.repeat(24) + '/profile-link')).status,
    ).toBe(404);
  });
});
