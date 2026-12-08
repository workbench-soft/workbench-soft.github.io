import { privateRoomName, privateRoomRoute } from './machine-private-path.ts';
import type { RoomStorage } from './machine-room-storage.ts';

export const PROFILE_REGISTER_ROOM_PATH = '/register-room';
export const PROFILE_ROOM_PREFIX = 'profile-room-v1:';
export const PROFILE_ROOM_LIMIT = 256;
type RegistryStorage = RoomStorage & {
  list?(options: { prefix: string; limit: number }): Promise<Map<string, unknown>>;
};

export function profileLinkRoomName(path: string): string | undefined {
  const privateRoute = privateRoomRoute(path);
  if (privateRoute?.action === '/profile-link') return privateRoomName(privateRoute.room);
  return /^\/games\/ws\/machine\/([a-f0-9]{24})\/profile-link$/.exec(path)?.[1];
}

export function validProfileRoomName(value: unknown): value is string {
  return typeof value === 'string' && /^(?:private-v1:)?[a-f0-9]{24}$/.test(value);
}

// Called inside the authoritative profile queue after session authentication.
// Record the room before allowing the link write. Retain conservative entries
// even if the room write fails or the participant later unlinks.
export async function registerProfileRoom(storage: RegistryStorage, roomName: string) {
  if (!validProfileRoomName(roomName)) throw Error('Invalid workshop identity');
  const key = PROFILE_ROOM_PREFIX + roomName;
  const existing = await storage.get([key]);
  if (existing.get(key) === true) return 'registered' as const;
  if (existing.has(key)) throw Error('Invalid workshop registry entry');
  if (!storage.list) throw Error('Workshop registry unavailable');
  const entries = await storage.list({ prefix: PROFILE_ROOM_PREFIX, limit: PROFILE_ROOM_LIMIT });
  // Never evict an older association to admit a new one: deletion still needs it.
  if (entries.size >= PROFILE_ROOM_LIMIT) return 'full' as const;
  await storage.put({ [key]: true });
  return 'registered' as const;
}
