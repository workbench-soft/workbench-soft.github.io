import { describe, expect, it } from 'vitest';
import { ProfileSessions } from './machine-profile-sessions.ts';
import { ProfileProgress } from './machine-profile-progress.ts';
import { PROFILE_ERASURE_KEY } from './machine-profile-erasure-marker.ts';
import { internalProfileResponse, PROFILE_INTERNAL_ORIGIN } from './machine-profile-internal.ts';
import { PROFILE_ROOM_PREFIX, profileLinkRoomName } from './machine-profile-room-registry.ts';
import { DeliveryStorage } from './machine-profile-delivery-fixture.ts';

const ROOM = 'a'.repeat(24);
const PRIVATE_ROOM = 'private-v1:' + ROOM;

describe('Profile workshop registration', () => {
  it('keeps public and private workshop names distinct and rejects unrelated paths', () => {
    expect(profileLinkRoomName('/games/ws/machine/' + ROOM + '/profile-link')).toBe(ROOM);
    expect(profileLinkRoomName('/games/ws/machine-private/' + ROOM + '/profile-link')).toBe(PRIVATE_ROOM);
    expect(profileLinkRoomName('/games/ws/machine/' + ROOM + '/profile-unlink')).toBeUndefined();
    expect(profileLinkRoomName('/games/ws/machine-private/invalid/profile-link')).toBeUndefined();
  });

  it('registers before authorization succeeds, deduplicates, and denies revoked sessions', async () => {
    const storage = new DeliveryStorage();
    const sessions = new ProfileSessions(storage);
    const progress = new ProfileProgress(storage);
    const token = (await sessions.create())!;
    const register = (roomName: unknown, secret = token) =>
      internalProfileResponse(
        new Request(PROFILE_INTERNAL_ORIGIN + '/register-room', {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + secret },
          body: JSON.stringify({ roomName }),
        }),
        storage,
        sessions,
        progress,
      );
    expect((await register(ROOM, 'f'.repeat(64))).status).toBe(403);
    expect((await register('invalid')).status).toBe(400);
    expect(storage.values.has(PROFILE_ROOM_PREFIX + ROOM)).toBe(false);
    storage.fail = true;
    expect((await register(ROOM)).status).toBe(503);
    storage.fail = false;
    expect((await register(ROOM)).status).toBe(204);
    expect(storage.values.get(PROFILE_ROOM_PREFIX + ROOM)).toBe(true);
    const writes = storage.writes;
    expect((await register(ROOM)).status).toBe(204);
    expect(storage.writes).toBe(writes);
    expect((await register(PRIVATE_ROOM)).status).toBe(204);
    expect(storage.values.get(PROFILE_ROOM_PREFIX + PRIVATE_ROOM)).toBe(true);
    await storage.put({ [PROFILE_ERASURE_KEY]: true });
    expect((await register('b'.repeat(24))).status).toBe(403);
    expect(storage.values.has(PROFILE_ROOM_PREFIX + 'b'.repeat(24))).toBe(false);
  });
});
