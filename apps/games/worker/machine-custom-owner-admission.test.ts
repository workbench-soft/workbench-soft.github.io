import { describe, expect, it } from 'vitest';
import { CustomOwnerHttp } from './machine-custom-owner-http.ts';
import { ProfileSessions } from './machine-profile-sessions.ts';
import { PROFILE_PATH, profileCookieHeader } from './machine-profile-credential.ts';
import { CUSTOM_SHARE_INTERNAL_PATH } from './machine-custom-share-code.ts';
import { PROFILE_INTERNAL_ORIGIN } from './machine-profile-internal.ts';
import { RoomQueue } from './machine-room-queue.ts';
import { PublicationMemory } from './machine-custom-publication-fixture.ts';

const origin = 'https://games.example.test';
const profileId = 'a'.repeat(32);
const shareRequest = () =>
  new Request(PROFILE_INTERNAL_ORIGIN + CUSTOM_SHARE_INTERNAL_PATH, {
    method: 'POST',
    body: JSON.stringify({ token: 'b'.repeat(64) }),
  });

async function fixture() {
  const storage = new PublicationMemory();
  const sessions = new ProfileSessions(storage);
  const token = (await sessions.create())!;
  const cookie = profileCookieHeader({ profileId, token }).split(';')[0];
  const api = new CustomOwnerHttp(storage);
  const queue = new RoomQueue();
  const owner = (body: string | ReadableStream<Uint8Array>, signal?: AbortSignal) => {
    const init = {
      method: 'POST',
      headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/json' },
      body,
      signal,
      duplex: 'half' as const,
    };
    return api.respond(
      new Request(origin + PROFILE_PATH + '/' + profileId + '/custom-availability', init),
      profileId,
      'custom-availability',
      sessions,
      queue,
    );
  };
  return { api, queue, owner };
}

describe('Custom mission request admission', () => {
  it('bounds guest queue admission while allowing an owner request to follow the admitted guest', async () => {
    const { api, queue, owner } = await fixture();
    const gate = new AbortController();
    const blocked = queue.run(
      () => new Promise<void>((resolve) => gate.signal.addEventListener('abort', () => resolve(), { once: true })),
    );
    await Promise.resolve();
    const guest = api.shared(shareRequest(), queue);
    const statuses = await Promise.all(
      Array.from({ length: 8 }, async () => (await api.shared(shareRequest(), queue)).status),
    );
    expect(statuses).toEqual(Array.from({ length: 8 }, () => 429));
    const pendingOwner = owner(JSON.stringify({ expectedProfileId: profileId }));
    expect((await api.shared(shareRequest(), queue)).status).toBe(429);
    gate.abort();
    await blocked;
    expect((await guest).status).toBe(404);
    expect((await pendingOwner).status).toBe(200);
    expect((await api.shared(shareRequest(), queue)).status).toBe(404);
  });

  it('does not hold the shared profile queue while reading a stalled owner upload', async () => {
    const { api, queue, owner } = await fixture();
    const controller = new AbortController();
    const body = new ReadableStream<Uint8Array>();
    const pending = owner(body, controller.signal);
    expect(await queue.run(() => 'profile operation completed')).toBe('profile operation completed');
    expect((await api.shared(shareRequest(), queue)).status).toBe(429);
    controller.abort();
    expect((await pending).status).toBe(400);
    expect((await owner(JSON.stringify({ expectedProfileId: profileId }))).status).toBe(200);
  });
});
