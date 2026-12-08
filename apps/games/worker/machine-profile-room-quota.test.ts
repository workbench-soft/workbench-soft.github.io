import { describe, expect, it } from 'vitest';
import { ProfileSessions } from './machine-profile-sessions.ts';
import { ProfileProgress } from './machine-profile-progress.ts';
import { internalProfileResponse, PROFILE_INTERNAL_ORIGIN } from './machine-profile-internal.ts';
import { PROFILE_ROOM_LIMIT, PROFILE_ROOM_PREFIX } from './machine-profile-room-registry.ts';
import { RoomMembers } from './machine-room-members.ts';
import { profileLinkResponse } from './machine-profile-link.ts';
import { PROFILE_COOKIE } from './machine-profile-credential.ts';
import { readProfileDeliveries } from './machine-profile-delivery-record.ts';
import { DeliveryStorage, PROFILE } from './machine-profile-delivery-fixture.ts';

const ROOM = 'a'.repeat(24);

describe('Profile workshop quota', () => {
  it('bounds new associations without evicting existing links or accepting untracked room writes', async () => {
    const storage = new DeliveryStorage();
    const sessions = new ProfileSessions(storage);
    const progress = new ProfileProgress(storage);
    const token = (await sessions.create())!;
    const rooms = Array.from({ length: PROFILE_ROOM_LIMIT }, (_, i) => i.toString(16).padStart(24, '0'));
    await storage.put(Object.fromEntries(rooms.map((room) => [PROFILE_ROOM_PREFIX + room, true])));
    const register = (roomName: string) =>
      internalProfileResponse(
        new Request(PROFILE_INTERNAL_ORIGIN + '/register-room', {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + token },
          body: JSON.stringify({ roomName }),
        }),
        storage,
        sessions,
        progress,
      );
    const writes = storage.writes;
    expect((await register(rooms[0])).status).toBe(204);
    expect((await register(ROOM)).status).toBe(429);
    expect(storage.writes).toBe(writes);
    expect((await storage.list({ prefix: PROFILE_ROOM_PREFIX, limit: PROFILE_ROOM_LIMIT + 1 })).size).toBe(
      PROFILE_ROOM_LIMIT,
    );

    const workshop = new DeliveryStorage();
    const members = new RoomMembers(workshop);
    const editor = await members.issue('editor');
    const origin = 'https://games.example.test';
    const response = await profileLinkResponse(
      new Request(origin + '/games/ws/machine/' + ROOM + '/profile-link', {
        method: 'POST',
        headers: {
          Origin: origin,
          Cookie: 'kinetic_member_v1=' + editor.token + '; ' + PROFILE_COOKIE + '=' + PROFILE + '.' + token,
        },
      }),
      members,
      workshop,
      async () => ((await register(ROOM)).status === 429 ? 'full' : false),
    );
    expect(response.status).toBe(429);
    expect(await readProfileDeliveries(workshop)).toEqual([]);
  });
});
