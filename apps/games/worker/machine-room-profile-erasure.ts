import { communityProfileGuard, type CommunityProfileGuard } from './machine-community-profile-guard.ts';
import { validProfileId } from './machine-profile-credential.ts';
import { PROFILE_DELIVERY_KEY, readProfileDeliveries } from './machine-profile-delivery-record.ts';
import { readPrivateBody } from './machine-private-body.ts';
import type { RoomStorage } from './machine-room-storage.ts';

export const ROOM_PROFILE_ERASE = 'https://kinetic-room.internal/erase-profile';
const reply = (status: number) => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });

// Called under the room queue. The marker check must never enter the profile
// mutation queue. A caller must not hold that queue while waiting on this room.
export async function roomProfileErasure(
  request: Request,
  storage: RoomStorage,
  status: CommunityProfileGuard,
) {
  if (request.url !== ROOM_PROFILE_ERASE || request.method !== 'POST') return reply(404);
  const body = await readPrivateBody(request);
  const { profileId } = body;
  if (!validProfileId(profileId) || Object.keys(body).length !== 1) return reply(400);
  try {
    if ((await status(profileId)) !== 'erased') return reply(403);
    const entries = await readProfileDeliveries(storage);
    const remaining = entries.filter((entry) => entry.profileId !== profileId);
    if (remaining.length !== entries.length) await storage.put({ [PROFILE_DELIVERY_KEY]: remaining });
    return reply(204);
  } catch {
    // Do not acknowledge cleanup unless the durable room write succeeded.
    return reply(503);
  }
}

export function eraseRoomProfile(request: Request, storage: RoomStorage, env?: Env) {
  const binding = (env as (Env & { PROFILES?: DurableObjectNamespace }) | undefined)?.PROFILES;
  if (!binding) return reply(503);
  return roomProfileErasure(request, storage, communityProfileGuard(binding));
}
