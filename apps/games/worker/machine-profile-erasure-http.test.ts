import { describe, expect, it } from 'vitest';
import { profileErasureEnabled, profileErasureResponse } from './machine-profile-erasure-http.ts';
import { ProfileErasure } from './machine-profile-erasure.ts';
import { PROFILE_ERASURE_KEY } from './machine-profile-erasure-marker.ts';
import { ProfileSessions } from './machine-profile-sessions.ts';
import { PROFILE_COOKIE, PROFILE_PATH } from './machine-profile-credential.ts';
import { RoomQueue } from './machine-room-queue.ts';
import { PublicationMemory } from './machine-custom-publication-fixture.ts';
import { routeProfile } from './machine-profile-router.ts';

const PROFILE = 'a'.repeat(32);
const OTHER = 'b'.repeat(32);
const ORIGIN = 'https://games.example.test';
const confirmation = { expectedProfileId: PROFILE, confirm: true };

class Memory extends PublicationMemory {
  async list() {
    return new Map(this.entries);
  }
}

function deletion(token?: string, body: object = confirmation, site = ORIGIN) {
  return new Request(ORIGIN + PROFILE_PATH + '/delete', {
    method: 'POST',
    headers: { Origin: site, ...(token ? { Cookie: PROFILE_COOKIE + '=' + PROFILE + '.' + token } : {}) },
    body: JSON.stringify(body),
  });
}

describe('Authenticated profile deletion', () => {
  it('requires both release gates and forwards only a confirmed active identity', async () => {
    expect(profileErasureEnabled({ PROFILE_API_ENABLED: '1' })).toBe(false);
    expect(profileErasureEnabled({ PROFILE_ERASURE_ENABLED: '1' })).toBe(false);
    expect(profileErasureEnabled({ PROFILE_API_ENABLED: '1', PROFILE_ERASURE_ENABLED: '1' })).toBe(true);
    const requests: Request[] = [];
    const binding = {
      idFromName: (name: string) => name,
      get: (name: string) => ({
        fetch: async (request: Request) => {
          requests.push(request);
          return Response.json({ name });
        },
      }),
    } as unknown as DurableObjectNamespace;
    const token = 'c'.repeat(64);
    const route = (request: Request, enabled = true) => routeProfile(request, binding, undefined, enabled);
    expect((await route(deletion(token), false)).status).toBe(404);
    expect((await route(deletion())).status).toBe(403);
    expect((await route(deletion(token, confirmation, 'https://foreign.test'))).status).toBe(403);
    expect((await route(deletion(token, { expectedProfileId: OTHER, confirm: true }))).status).toBe(409);
    expect((await route(deletion(token, { ...confirmation, confirm: false }))).status).toBe(400);
    expect((await route(deletion(token, { ...confirmation, token }))).status).toBe(400);
    expect(requests).toHaveLength(0);
    await route(deletion(token));
    expect(new URL(requests[0].url).pathname).toBe(PROFILE_PATH + '/' + PROFILE + '/delete');
    expect(await requests[0].json()).toEqual(confirmation);
  });

  it('acknowledges only durable revocation and clears the session before asynchronous cleanup', async () => {
    const storage = new Memory();
    const sessions = new ProfileSessions(storage);
    const token = (await sessions.create())!;
    const device = (await sessions.redeem((await sessions.transfer(token))!.secret))!;
    const queue = new RoomQueue();
    const erasure = new ProfileErasure(storage, sessions);
    const erase = (request: Request) => profileErasureResponse(request, PROFILE, erasure, queue);
    expect((await erase(deletion('f'.repeat(64)))).status).toBe(403);
    expect((await erase(deletion(token, { ...confirmation, confirm: false }))).status).toBe(400);
    expect((await erase(deletion(token, { expectedProfileId: OTHER, confirm: true }))).status).toBe(409);
    storage.fail = true;
    expect((await erase(deletion(token))).status).toBe(503);
    expect(storage.entries.has(PROFILE_ERASURE_KEY)).toBe(false);
    storage.fail = false;
    const accepted = await erase(deletion(token));
    expect(accepted.status).toBe(202);
    expect(await accepted.json()).toEqual({ status: 'deletion-requested' });
    expect(accepted.headers.get('Set-Cookie')).toContain('Max-Age=0');
    expect(accepted.headers.get('Cache-Control')).toBe('no-store');
    expect(storage.entries.get(PROFILE_ERASURE_KEY)).toBe(true);
    expect(storage.alarmAt).not.toBeNull();
    expect(await sessions.authenticate(device)).toBe(false);
    expect((await erase(deletion(token))).status).toBe(403);
    await erasure.cleanup();
    expect([...storage.entries]).toEqual([[PROFILE_ERASURE_KEY, true]]);
  });
});
