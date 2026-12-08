import { describe, expect, it } from 'vitest';
import { ProfileSessions } from './machine-profile-sessions.ts';
import { PROFILE_PATH, profileCookieHeader } from './machine-profile-credential.ts';
import { CustomOwnerHttp } from './machine-custom-owner-http.ts';
import { RoomQueue } from './machine-room-queue.ts';
import { PublicationMemory } from './machine-custom-publication-fixture.ts';

const origin = 'https://games.example.test';
const id = 'a'.repeat(32);

describe('Custom publication availability', () => {
  it('authenticates without storing a mission or consuming the verification quota', async () => {
    const storage = new PublicationMemory();
    const sessions = new ProfileSessions(storage);
    const token = (await sessions.create())!;
    const cookie = profileCookieHeader({ profileId: id, token }).split(';')[0];
    const owner = new CustomOwnerHttp(storage);
    const queue = new RoomQueue();
    const reply = (body: object, credential = cookie) =>
      owner.respond(
        new Request(origin + PROFILE_PATH + '/' + id + '/custom-availability', {
          method: 'POST',
          headers: { Origin: origin, Cookie: credential, 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        }),
        id,
        'custom-availability',
        sessions,
        queue,
      );
    const writes = storage.writes;
    expect((await reply({ expectedProfileId: id }, '')).status).toBe(403);
    expect((await reply({ expectedProfileId: 'b'.repeat(32) })).status).toBe(409);
    expect((await reply({ expectedProfileId: id, submission: {} })).status).toBe(400);
    const response = await reply({ expectedProfileId: id });
    expect(await response.json()).toEqual({ enabled: true, profileId: id });
    expect(storage.writes).toBe(writes);
    await sessions.signOut(token);
    expect((await reply({ expectedProfileId: id })).status).toBe(403);
  });
});
