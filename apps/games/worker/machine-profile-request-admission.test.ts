import { afterEach, describe, expect, it, vi } from 'vitest';
import { routeProfile } from './machine-profile-router.ts';
import { PROFILE_COOKIE, PROFILE_PATH } from './machine-profile-credential.ts';
import { CUSTOM_BODY_TIMEOUT_MS } from './machine-custom-owner-body.ts';

const origin = 'https://games.example.test';
const id = 'a'.repeat(32);
const token = 'b'.repeat(64);
function fixture() {
  const forwarded: Request[] = [];
  const binding = {
    idFromName: (name: string) => name,
    get: () => ({
      fetch: async (request: Request) => {
        forwarded.push(request);
        return new Response(null, { status: 204 });
      },
    }),
  } as unknown as DurableObjectNamespace;
  const call = (action: string, body?: string | ReadableStream<Uint8Array>, signedIn = true) => {
    const init = {
      method: 'POST',
      headers: {
        Origin: origin,
        'Content-Type': 'application/json',
        ...(signedIn ? { Cookie: PROFILE_COOKIE + '=' + id + '.' + token } : {}),
      },
      body,
      duplex: 'half' as const,
    };
    return routeProfile(new Request(origin + PROFILE_PATH + '/' + action, init), binding);
  };
  return { call, forwarded };
}

afterEach(() => {
  vi.useRealTimers();
});

describe('Profile mutation admission', () => {
  it('rejects malformed and stale mutation bodies before forwarding', async () => {
    const { call, forwarded } = fixture();
    for (const action of ['transfer', 'revoke-others', 'sign-out']) {
      expect((await call(action, '{')).status).toBe(400);
      expect((await call(action, '[]')).status).toBe(400);
      expect((await call(action, JSON.stringify({ expectedProfileId: 'c'.repeat(32) }))).status).toBe(409);
      expect((await call(action, JSON.stringify({ expectedProfileId: 'x'.repeat(1024) }))).status).toBe(400);
    }
    expect((await call('transfer', '{}')).status).toBe(400);
    expect((await call('revoke-others')).status).toBe(400);
    expect(forwarded).toHaveLength(0);
    expect((await call('transfer', JSON.stringify({ expectedProfileId: id }))).status).toBe(204);
    expect((await call('revoke-others', JSON.stringify({ expectedProfileId: id }))).status).toBe(204);
    expect((await call('sign-out', '{}')).status).toBe(204);
    expect(forwarded).toHaveLength(3);
    expect((await call('sign-out', '{}', false)).status).toBe(204);
    expect(forwarded).toHaveLength(3);
  });

  it('times out incomplete transfer redemption without allocating a profile object', async () => {
    vi.useFakeTimers();
    const { call, forwarded } = fixture();
    const pending = call('redeem', new ReadableStream<Uint8Array>(), false);
    await vi.advanceTimersByTimeAsync(CUSTOM_BODY_TIMEOUT_MS);
    expect((await pending).status).toBe(403);
    expect(forwarded).toHaveLength(0);
    expect((await call('redeem', JSON.stringify({ code: id + '.' + token }), false)).status).toBe(204);
    expect(forwarded).toHaveLength(1);
    expect(await forwarded[0].json()).toEqual({ secret: token });
  });
});
