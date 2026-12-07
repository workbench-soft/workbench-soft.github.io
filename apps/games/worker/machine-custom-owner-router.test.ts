import { describe, expect, it } from 'vitest';
import { PROFILE_COOKIE, PROFILE_PATH } from './machine-profile-credential.ts';
import { routeCustomOwner } from './machine-custom-owner-router.ts';
import { customOwnerEnabled } from './machine-custom-owner-path.ts';

const origin = 'https://games.example.test';
const id = 'a'.repeat(32);
const cookie = PROFILE_COOKIE + '=' + id + '.' + 'b'.repeat(64);
const body = JSON.stringify({ expectedProfileId: id, revisionId: 'c'.repeat(64) });

function request(action = 'custom-read', site = origin, credential = cookie) {
  return new Request(origin + PROFILE_PATH + '/' + action + '?private=ignored', {
    method: 'POST',
    headers: { Origin: site, Cookie: credential, 'Content-Type': 'application/json', Authorization: 'ignored' },
    body,
  });
}

describe('Custom publication owner routing', () => {
  it('requires both gates, same origin, a single profile cookie and an exact action', async () => {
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
    expect(customOwnerEnabled({ PROFILE_API_ENABLED: '1' })).toBe(false);
    expect(customOwnerEnabled({ CUSTOM_PUBLICATION_ENABLED: '1' })).toBe(false);
    expect(customOwnerEnabled({ PROFILE_API_ENABLED: '1', CUSTOM_PUBLICATION_ENABLED: '1' })).toBe(true);
    expect((await routeCustomOwner(request(), binding, false)).status).toBe(404);
    expect((await routeCustomOwner(request('custom-read', 'https://foreign.test'), binding, true)).status).toBe(403);
    expect((await routeCustomOwner(request('custom-read', origin, cookie + '; ' + cookie), binding, true)).status).toBe(
      403,
    );
    expect((await routeCustomOwner(request(id + '/custom-read'), binding, true)).status).toBe(404);
    expect(requests).toHaveLength(0);
    const incoming = request('custom-read', origin, 'other=secret; ' + cookie);
    incoming.headers.set('X-Untrusted', 'ignored');
    incoming.headers.set('X-Profile-Id', 'spoofed');
    const response = await routeCustomOwner(incoming, binding, true);
    expect(await response.json()).toEqual({ name: id });
    const forwarded = requests[0];
    expect(new URL(forwarded.url).pathname).toBe(PROFILE_PATH + '/' + id + '/custom-read');
    expect(new URL(forwarded.url).search).toBe('');
    expect(forwarded.headers.get('Cookie')).toBe(cookie);
    expect([...forwarded.headers.keys()]).toEqual(['content-type', 'cookie', 'origin']);
    expect(forwarded.headers.get('Origin')).toBe(origin);
    expect(forwarded.headers.get('Content-Type')).toBe('application/json');
    expect(forwarded.method).toBe('POST');
    expect(await forwarded.text()).toBe(body);
  });
});
