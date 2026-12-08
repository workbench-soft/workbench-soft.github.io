import { describe, expect, it } from 'vitest';
import { ProfileErasure, ROOM_ERASURE_PENDING } from './machine-profile-erasure.ts';
import { PROFILE_ERASURE_KEY } from './machine-profile-erasure-marker.ts';
import { ProfileSessions } from './machine-profile-sessions.ts';
import { PROFILE_ROOM_PREFIX, registerProfileRoom } from './machine-profile-room-registry.ts';
import { eraseRegisteredProfileRooms } from './machine-profile-room-erasure.ts';
import { PublicationMemory } from './machine-custom-publication-fixture.ts';
import { RoomQueue } from './machine-room-queue.ts';

const PROFILE = 'a'.repeat(32);
const ROOM = 'b'.repeat(24);
const PRIVATE_ROOM = 'private-v1:' + ROOM;

class RegistryMemory extends PublicationMemory {
  async list(options?: { prefix?: string; limit: number }) {
    const entries = [...this.entries].filter(([key]) => !options?.prefix || key.startsWith(options.prefix));
    return new Map(entries.slice(0, options?.limit));
  }
}

describe('Durable workshop erasure orchestration', () => {
  it('retries only unconfirmed rooms after restart, outside the profile queue', async () => {
    const storage = new RegistryMemory();
    const sessions = new ProfileSessions(storage);
    const token = (await sessions.create())!;
    const queue = new RoomQueue();
    const attempts: string[] = [];
    let fail = true;
    await registerProfileRoom(storage, ROOM);
    await registerProfileRoom(storage, PRIVATE_ROOM);
    await storage.put({ 'private-data': 'erase after room cleanup' });
    const erase = (id: string) =>
      eraseRegisteredProfileRooms(storage, id, (room, profile) =>
        queue.run(async () => {
          expect(profile).toBe(PROFILE);
          expect(await sessions.authenticate(token)).toBe(false);
          attempts.push(room);
          if (room === PRIVATE_ROOM && fail) throw Error('Room unavailable');
        }),
      );
    const erasure = new ProfileErasure(storage, sessions, Date.now, undefined, erase);
    expect(await queue.run(() => erasure.revoke(token, PROFILE))).toBe(true);
    await expect(erasure.cleanup()).rejects.toThrow('Workshop erasure not confirmed');
    expect(storage.entries.has(PROFILE_ROOM_PREFIX + ROOM)).toBe(false);
    expect(storage.entries.has(PROFILE_ROOM_PREFIX + PRIVATE_ROOM)).toBe(true);
    expect(storage.entries.get(ROOM_ERASURE_PENDING)).toBe(PROFILE);
    expect(storage.entries.has('private-data')).toBe(true);
    expect(storage.alarmAt).not.toBeNull();
    fail = false;
    await new ProfileErasure(storage, sessions, Date.now, undefined, erase).cleanup();
    expect(attempts).toEqual([ROOM, PRIVATE_ROOM, PRIVATE_ROOM]);
    expect([...storage.entries]).toEqual([[PROFILE_ERASURE_KEY, true]]);
  });

  it('bounds cleanup and preserves the pending marker until every room confirms', async () => {
    const storage = new RegistryMemory();
    const sessions = new ProfileSessions(storage);
    const token = (await sessions.create())!;
    for (let i = 0; i < 9; i++) await registerProfileRoom(storage, i.toString(16).padStart(24, '0'));
    const cleared: string[] = [];
    const erase = (id: string) =>
      eraseRegisteredProfileRooms(storage, id, async (room) => {
        cleared.push(room);
      });
    const erasure = new ProfileErasure(storage, sessions, Date.now, undefined, erase);
    await erasure.begin(token, PROFILE);
    expect(cleared).toHaveLength(8);
    expect(storage.entries.has(ROOM_ERASURE_PENDING)).toBe(true);
    expect(storage.alarmAt).not.toBeNull();
    await erasure.cleanup();
    expect(cleared).toHaveLength(9);
    expect([...storage.entries]).toEqual([[PROFILE_ERASURE_KEY, true]]);
  });
});
