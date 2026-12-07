import type { RoomStorage } from './machine-room-storage.ts';

export const PROFILE_ERASURE_KEY = 'profile-erasure-v1';

// Any stored marker, including an invalid one, denies access. Never allow a
// previously issued profile ID to be created again or accept late credits.
export async function profileErased(storage: RoomStorage) {
  return (await storage.get([PROFILE_ERASURE_KEY])).has(PROFILE_ERASURE_KEY);
}
