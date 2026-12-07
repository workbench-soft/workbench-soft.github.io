import { describe, expect, it } from 'vitest';
import { ACTOR, DeliveryStorage, PROFILE } from './machine-profile-delivery-fixture.ts';
import { linkProfile, readProfileDeliveries } from './machine-profile-delivery-record.ts';
import { ProfileSessions } from './machine-profile-sessions.ts';
import { ProfileProgress } from './machine-profile-progress.ts';
import { internalProfileResponse, PROFILE_INTERNAL_ORIGIN } from './machine-profile-internal.ts';
import { PROFILE_ERASURE_KEY } from './machine-profile-erasure-marker.ts';
import {
  MAX_PROFILE_ROOMS,
  PROFILE_ROOMS_KEY,
  PROFILE_ROOM_REGISTER_PATH,
  readProfileRooms,
  registerProfileRoom,
} from './machine-profile-room-index.ts';

const ROOM = 'a'.repeat(64);
const OTHER = 'b'.repeat(64);

async function fixture() {
  const storage = new DeliveryStorage();
  const sessions = new ProfileSessions(storage);
  const progress = new ProfileProgress(storage);
  const token = (await sessions.create())!;
  const register = (roomId: unknown = ROOM, secret = token) =>
    registerProfileRoom(storage, sessions, secret, roomId);
  const request = (roomId: unknown, secret = token, origin = PROFILE_INTERNAL_ORIGIN) =>
    internalProfileResponse(
      new Request(origin + PROFILE_ROOM_REGISTER_PATH, {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + secret },
        body: JSON.stringify({ roomId }),
      }),
      storage,
      sessions,
      progress,
    );
  return { storage, register, request };
}

describe('Durable profile room index', () => {
  it('accepts authenticated internal registration and denies stale sessions and malformed identities', async () => {
    const { storage, request } = await fixture();
    expect((await request(ROOM, 'f'.repeat(64))).status).toBe(403);
    expect((await request('bad')).status).toBe(400);
    expect((await request(ROOM, undefined, 'https://public.example')).status).toBe(403);
    expect((await request(ROOM)).status).toBe(204);
    const writes = storage.writes;
    expect((await request(ROOM)).status).toBe(204);
    expect(storage.writes).toBe(writes);
    await storage.put({ [PROFILE_ERASURE_KEY]: true });
    expect((await request(OTHER)).status).toBe(403);
    expect(await readProfileRooms(storage)).toEqual([ROOM]);
  });

  it('registers before room commit, so interrupted writes remain discoverable and retryable', async () => {
    const { storage, register } = await fixture();
    const room = new DeliveryStorage();
    room.fail = true;
    await expect(linkProfile(room, ACTOR, PROFILE, register)).rejects.toThrow();
    expect(await readProfileRooms(storage)).toEqual([ROOM]);
    expect(await readProfileDeliveries(room)).toEqual([]);
    room.fail = false;
    expect(await linkProfile(room, ACTOR, PROFILE, register)).toBe('created');
    expect(await linkProfile(room, ACTOR, PROFILE, register)).toBe('linked');
    expect(await readProfileRooms(storage)).toEqual([ROOM]);
    expect(await readProfileDeliveries(room)).toHaveLength(1);
  });

  it('fails closed at the index limit or on a failed index write', async () => {
    const { storage, register, request } = await fixture();
    const room = new DeliveryStorage();
    storage.fail = true;
    await expect(linkProfile(room, ACTOR, PROFILE, register)).rejects.toThrow();
    expect(await readProfileDeliveries(room)).toEqual([]);
    storage.fail = false;
    const full = Array.from({ length: MAX_PROFILE_ROOMS }, (_, i) => i.toString(16).padStart(64, '0'));
    await storage.put({ [PROFILE_ROOMS_KEY]: full });
    expect((await request(full[0])).status).toBe(204);
    expect((await request(ROOM)).status).toBe(429);
    expect(await linkProfile(room, ACTOR, PROFILE, register)).toBe('registration-full');
    expect(await readProfileDeliveries(room)).toEqual([]);
  });
});
