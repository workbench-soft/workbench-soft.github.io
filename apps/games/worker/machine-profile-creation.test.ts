import { describe, expect, it } from 'vitest';
import { routeProfile } from './machine-profile-router.ts';
import { CREATION_OBJECT_NAME, CREATION_PATH, ProfileCreationHttp } from './machine-profile-creation-http.ts';
import { CREATION_GLOBAL_LIMIT, CREATION_LEDGER, CREATION_WINDOW } from './machine-profile-creation-ledger.ts';
import { PublicationMemory } from './machine-custom-publication-fixture.ts';
import { creationSource } from './machine-profile-creation-source.ts';
import { PROFILE_PATH } from './machine-profile-credential.ts';

const origin = 'https://games.example.test';
const secret = 'a'.repeat(64);
function request(ip = '192.0.2.1') {
  return new Request(origin + PROFILE_PATH + '/create', {
    method: 'POST',
    headers: { Origin: origin, 'CF-Connecting-IP': ip },
  });
}
function reservation(source: string) {
  return new Request(CREATION_PATH, { method: 'POST', body: JSON.stringify({ source }) });
}

describe('Guest profile creation admission', () => {
  it('normalizes source networks and fails closed without trusted ingress or a configured key', async () => {
    expect(await creationSource(request('2001:db8:1:2::1'), secret)).toBe(
      await creationSource(request('2001:0db8:0001:0002::9'), secret),
    );
    expect(await creationSource(request('192.0.2.1'), secret)).not.toBe(
      await creationSource(request('192.0.2.2'), secret),
    );
    await expect(creationSource(request(), undefined)).rejects.toThrow('admission not configured');
    await expect(creationSource(request('not-an-ip'), secret)).rejects.toThrow('Invalid source address');
  });

  it('reserves before allocating a profile, throttles across restarts and expires on alarm', async () => {
    const storage = new PublicationMemory();
    let now = 1000;
    let admission = new ProfileCreationHttp(storage, () => now);
    const allocations: string[] = [];
    const forwardedAddresses: (string | null)[] = [];
    const binding = {
      idFromName: (name: string) => name,
      get: (name: string) => ({
        fetch: async (req: Request) => {
          if (name === CREATION_OBJECT_NAME) {
            forwardedAddresses.push(req.headers.get('CF-Connecting-IP'));
            return admission.respond(req, true);
          }
          allocations.push(name);
          return new Response(null, { status: 201 });
        },
      }),
    } as unknown as DurableObjectNamespace;
    expect((await routeProfile(request(), binding)).status).toBe(503);
    expect(allocations).toHaveLength(0);
    const attempts = await Promise.all(Array.from({ length: 4 }, () => routeProfile(request(), binding, secret)));
    expect(attempts.map((response) => response.status)).toEqual([201, 201, 201, 201]);
    admission = new ProfileCreationHttp(storage, () => now);
    expect((await routeProfile(request(), binding, secret)).status).toBe(429);
    expect(allocations).toHaveLength(4);
    expect(JSON.stringify(storage.entries.get(CREATION_LEDGER))).not.toContain('192.0.2.1');
    expect(storage.alarmAt).toBe(now + CREATION_WINDOW);
    now += CREATION_WINDOW;
    storage.alarmAt = null;
    await admission.alarm();
    expect(storage.entries.has(CREATION_LEDGER)).toBe(false);
    expect((await routeProfile(request(), binding, secret)).status).toBe(201);
    expect(forwardedAddresses).toEqual([null, null, null, null, null, null]);
  });

  it('caps global reservations and never allocates quota on failed persistence', async () => {
    const storage = new PublicationMemory();
    const admission = new ProfileCreationHttp(storage, () => 1000);
    storage.fail = true;
    expect((await admission.respond(reservation('a'.repeat(64)), true)).status).toBe(503);
    expect(storage.entries.has(CREATION_LEDGER)).toBe(false);
    storage.fail = false;
    for (let i = 0; i < CREATION_GLOBAL_LIMIT; i++) {
      const source = i.toString(16).padStart(64, '0');
      expect((await admission.respond(reservation(source), true)).status).toBe(204);
    }
    expect((await admission.respond(reservation('f'.repeat(64)), true)).status).toBe(429);
    expect((await admission.respond(reservation('f'.repeat(64)), false)).status).toBe(404);
  });
});
