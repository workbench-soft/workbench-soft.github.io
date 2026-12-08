import { decodeVerifiedCredits } from '../src/shared/machine-verified-credit-ledger.ts';
import { decodeProfileAccess, PROFILE_ACCESS_KEY } from './machine-profile-access.ts';
import type { ProfileSessions } from './machine-profile-sessions.ts';
import type { ProfileProgress } from './machine-profile-progress.ts';
import type { RoomStorage } from './machine-room-storage.ts';
import { PROFILE_ERASURE_KEY } from './machine-profile-erasure-marker.ts';

import { readPrivateBody } from './machine-private-body.ts';
import {
  PROFILE_REGISTER_ROOM_PATH,
  registerProfileRoom,
  validProfileRoomName,
} from './machine-profile-room-registry.ts';

export const PROFILE_INTERNAL_ORIGIN = 'https://kinetic-profile.internal';

// These routes are never forwarded by the public Worker router.
export async function internalProfileResponse(
  request: Request,
  storage: RoomStorage,
  sessions: ProfileSessions,
  progress: ProfileProgress,
) {
  const url = new URL(request.url);
  if (url.origin !== PROFILE_INTERNAL_ORIGIN || request.method !== 'POST') return new Response(null, { status: 403 });
  if (url.pathname === '/authorize') {
    const token = request.headers.get('Authorization')?.replace(/^Bearer /, '');
    return new Response(null, { status: (await sessions.authenticate(token)) ? 204 : 403 });
  }
  if (url.pathname === PROFILE_REGISTER_ROOM_PATH) {
    const token = request.headers.get('Authorization')?.replace(/^Bearer /, '');
    if (!(await sessions.authenticate(token))) return new Response(null, { status: 403 });
    const body = await readPrivateBody(request);
    if (!validProfileRoomName(body.roomName) || Object.keys(body).length !== 1)
      return new Response(null, { status: 400 });
    try {
      const result = await registerProfileRoom(storage, body.roomName);
      return new Response(null, { status: result === 'full' ? 429 : 204 });
    } catch {
      return new Response(null, { status: 503 });
    }
  }
  if (url.pathname !== '/credit') return new Response(null, { status: 404 });
  const entries = await storage.get([PROFILE_ACCESS_KEY, PROFILE_ERASURE_KEY]);
  if (entries.has(PROFILE_ERASURE_KEY)) return new Response(null, { status: 410 });
  const access = decodeProfileAccess(entries.get(PROFILE_ACCESS_KEY));
  if (!access) return new Response(null, { status: 404 });
  // A durable explicit room link may receive already earned credit even when
  // every device is offline. Only authenticated internal room code can call it.
  await progress.mergeEarned(decodeVerifiedCredits(await request.json()));
  return new Response(null, { status: 204 });
}
