import type { RoomStorage } from './machine-room-storage.ts';

export const CUSTOM_SUBMISSION_INTERVAL_MS = 30_000;
const KEY = 'custom-verification-reservation-v1';

// Reserve before running physics; persists across reconstruction, including
// failed or cancelled replay. The caller serializes access per profile.
export async function reserveCustomVerification(storage: RoomStorage, now: number) {
  const previous = (await storage.get([KEY])).get(KEY);
  if (previous !== undefined) {
    if (typeof previous !== 'number' || !Number.isSafeInteger(previous) || previous < 0)
      throw Error('Invalid custom verification reservation');
    if (now - previous < CUSTOM_SUBMISSION_INTERVAL_MS) return false;
  }
  await storage.put({ [KEY]: now });
  return true;
}
