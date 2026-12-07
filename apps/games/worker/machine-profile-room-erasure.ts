import { validProfileId } from './machine-profile-credential.ts';
import { PROFILE_ROOM_PREFIX, validProfileRoomName } from './machine-profile-room-registry.ts';
import { ROOM_PROFILE_ERASE } from './machine-room-profile-erasure.ts';

const ROOM_BATCH = 8;
type RegistryStorage = {
  list(options: { prefix: string; limit: number }): Promise<Map<string, unknown>>;
  delete(keys: string[]): Promise<number>;
};
type EraseRoom = (roomName: string, profileId: string) => Promise<void>;

// Only after durable revocation, and never while holding the profile queue.
// Acknowledge each room by deleting its discovery key only after a confirmed
// durable cleanup. Bounded batches keep the retry alarm responsive.
export async function eraseRegisteredProfileRooms(
  storage: RegistryStorage,
  profileId: string,
  eraseRoom: EraseRoom,
): Promise<boolean> {
  if (!validProfileId(profileId)) throw Error('Invalid erasure profile identity');
  const options = { prefix: PROFILE_ROOM_PREFIX, limit: ROOM_BATCH };
  const rooms = await storage.list(options);
  if (!rooms.size) return true;
  const results = await Promise.allSettled(
    [...rooms].map(async ([key, value]) => {
      const name = key.slice(PROFILE_ROOM_PREFIX.length);
      if (!key.startsWith(PROFILE_ROOM_PREFIX) || value !== true || !validProfileRoomName(name))
        throw Error('Invalid workshop registry entry');
      await eraseRoom(name, profileId);
      return key;
    }),
  );
  const completed = results.flatMap((result) => (result.status === 'fulfilled' ? [result.value] : []));
  if (completed.length) await storage.delete(completed);
  if (completed.length !== rooms.size) throw Error('Workshop erasure not confirmed');
  return !(await storage.list({ ...options, limit: 1 })).size;
}

export function roomErasureTarget(binding: DurableObjectNamespace): EraseRoom {
  return async (roomName, profileId) => {
    const response = await binding.get(binding.idFromName(roomName)).fetch(ROOM_PROFILE_ERASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profileId }),
      signal: AbortSignal.timeout(30_000),
    });
    if (response.status !== 204) throw Error('Workshop erasure not confirmed');
  };
}
