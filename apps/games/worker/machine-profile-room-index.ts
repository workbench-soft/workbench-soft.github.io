import { readPrivateBody } from './machine-private-body.ts';
import type { ProfileSessions } from './machine-profile-sessions.ts';
import type { RoomStorage } from './machine-room-storage.ts';

export const PROFILE_ROOM_REGISTER_PATH = '/register-room';
export const PROFILE_ROOMS_KEY = 'profile-room-index-v1';
export const MAX_PROFILE_ROOMS = 256;
export type ProfileRoomRegistration = 'registered' | 'denied' | 'full';

export function validRoomObjectId(value: unknown): value is string {
  return typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
}

export async function readProfileRooms(storage: RoomStorage): Promise<string[]> {
  const value = (await storage.get([PROFILE_ROOMS_KEY])).get(PROFILE_ROOMS_KEY);
  if (value === undefined) return [];
  if (
    !Array.isArray(value) ||
    value.length > MAX_PROFILE_ROOMS ||
    !value.every(validRoomObjectId) ||
    new Set(value).size !== value.length
  )
    throw Error('Invalid profile room index');
  return value;
}

// Caller holds the authoritative profile queue: authentication and indexing
// must serialize with revocation. A room commits its association only after
// this durable write, so an interrupted local write can leave only a safe
// extra cleanup target, never an undiscoverable newly committed association.
export async function registerProfileRoom(
  storage: RoomStorage,
  sessions: ProfileSessions,
  token: unknown,
  roomId: unknown,
): Promise<ProfileRoomRegistration> {
  if (!validRoomObjectId(roomId) || !(await sessions.authenticate(token))) return 'denied';
  const rooms = await readProfileRooms(storage);
  if (rooms.includes(roomId)) return 'registered';
  if (rooms.length >= MAX_PROFILE_ROOMS) return 'full';
  await storage.put({ [PROFILE_ROOMS_KEY]: [...rooms, roomId] });
  return 'registered';
}

export async function registerProfileRoomResponse(request: Request, storage: RoomStorage, sessions: ProfileSessions) {
  const body = await readPrivateBody(request);
  if (!validRoomObjectId(body.roomId) || Object.keys(body).length !== 1) return new Response(null, { status: 400 });
  const token = request.headers.get('Authorization')?.replace(/^Bearer /, '');
  try {
    const result = await registerProfileRoom(storage, sessions, token, body.roomId);
    return new Response(null, { status: result === 'registered' ? 204 : result === 'full' ? 429 : 403 });
  } catch {
    return new Response(null, { status: 503 });
  }
}
