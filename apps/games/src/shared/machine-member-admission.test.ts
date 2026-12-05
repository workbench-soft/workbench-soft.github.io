import { describe, expect, it } from 'vitest';
import { memberCookie, memberCookieHeader, membershipOrigin } from '../../worker/machine-member-cookie.ts';
import { membershipResponse } from '../../worker/machine-member-admission.ts';
import { RoomMembers } from '../../worker/machine-room-members.ts';
import type { RoomStorage } from '../../worker/machine-room-storage.ts';
import { MachinePeers } from '../../worker/machine-peers.ts';

const origin = 'https://games.example.test';
const path = '/games/ws/machine/' + 'a'.repeat(24);
const token = 'b'.repeat(64);
const request = (headers: HeadersInit = { Origin: origin }, method = 'POST') =>
  new Request(origin + path + '/membership', { method, headers });

const emptyPeers = () => new MachinePeers({ getWebSockets: () => [] } as unknown as DurableObjectState);

function registry() {
  const values = new Map<string, unknown>();
  const storage: RoomStorage = {
    get: async (keys) => new Map(keys.filter((key) => values.has(key)).map((key) => [key, values.get(key)])),
    put: async (entries) => {
      for (const [key, value] of Object.entries(entries)) values.set(key, structuredClone(value));
    },
  };
  return new RoomMembers(storage);
}

describe('Kinetic membership cookies', () => {
  it('scopes credentials to the room and protects them from script and cross-site requests', () => {
    const cookie = memberCookieHeader(path, token);
    const expected = 'kinetic_member_v1=' + token + '; Path=' + path;
    expect(cookie).toBe(expected + '; HttpOnly; Secure; SameSite=Strict; Max-Age=31536000');
    expect(() => memberCookieHeader('/invalid', token)).toThrow('Invalid membership cookie');
    expect(memberCookie(request({ Cookie: cookie.split(';')[0] }))).toBe(token);
    expect(memberCookie(request({ Cookie: 'kinetic_member_v1=invalid' }))).toBe('');
    expect(memberCookie(request({ Cookie: 'kinetic_member_v1=x; kinetic_member_v1=y' }))).toBe('');
    expect(memberCookie(request())).toBeUndefined();
  });

  it('requires an exact same origin including the port', () => {
    expect(membershipOrigin(request())).toBe(true);
    expect(membershipOrigin(request({}))).toBe(false);
    expect(membershipOrigin(request({ Origin: origin + ':8443' }))).toBe(false);
    expect(membershipOrigin(request({ Origin: 'https://localhost' }))).toBe(false);
  });

  it('enrolls only editors and returns stable public identity without secrets', async () => {
    const members = registry();
    const response = await membershipResponse(request(), members, emptyPeers());
    expect(response.status).toBe(201);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    const member = await response.json();
    expect(member).toMatchObject({ role: 'editor' });
    expect(Object.keys(member as object).toSorted()).toEqual(['participantId', 'role']);
    const cookie = response.headers.get('Set-Cookie')!.split(';')[0];
    const resumed = await membershipResponse(request({ Origin: origin, Cookie: cookie }), members, emptyPeers());
    expect(resumed.status).toBe(200);
    expect(await resumed.json()).toEqual(member);
    expect(resumed.headers.has('Set-Cookie')).toBe(false);
    expect(await members.roster()).toHaveLength(1);
  });

  it('rejects invalid credentials and cross-origin or non-POST enrollment without creating a member', async () => {
    const members = registry();
    const bad = [
      request({ Origin: origin, Cookie: 'kinetic_member_v1=' + token }),
      request({ Origin: 'https://other.example.test' }),
      request({}, 'GET'),
    ];
    for (const req of bad) expect((await membershipResponse(req, members, emptyPeers())).status).toBe(403);
    expect(await members.roster()).toEqual([]);
  });
});
