import { PROFILE_INTERNAL_ORIGIN } from './machine-profile-internal.ts';
import { PROFILE_REGISTER_ROOM_PATH, profileLinkRoomName } from './machine-profile-room-registry.ts';
import type { RoomStorage } from './machine-room-storage.ts';
import type { RoomMembers } from './machine-room-members.ts';
import type { RoomQueue } from './machine-room-queue.ts';
import { profileLinkResponse, type ProfileAuthorizer } from './machine-profile-link.ts';
import { profileUnlinkResponse } from './machine-profile-unlink.ts';
import { deliverProfileCredits } from './machine-profile-delivery.ts';

export type ProfileEnv = { PROFILES?: DurableObjectNamespace; PROFILE_API_ENABLED?: string };
export function profileTarget(env: ProfileEnv, profileId: string) {
  const namespace = env.PROFILES;
  if (!namespace) throw Error('Profile service unavailable');
  return namespace.get(namespace.idFromName(profileId));
}

export function linkRoomProfile(request: Request, members: RoomMembers, storage: RoomStorage, env: Env) {
  const config = env as Env & ProfileEnv;
  if (config.PROFILE_API_ENABLED !== '1') return new Response('Not found', { status: 404 });
  const path = new URL(request.url).pathname;
  const unlink = path.endsWith('/profile-unlink');
  const roomName = profileLinkRoomName(path);
  if (!unlink && !roomName) return new Response('Not found', { status: 404 });
  const authorize: ProfileAuthorizer = async ({ profileId, token }) => {
    const endpoint = PROFILE_INTERNAL_ORIGIN + (unlink ? '/authorize' : PROFILE_REGISTER_ROOM_PATH);
    const response = await profileTarget(config, profileId).fetch(endpoint, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token },
      ...(unlink ? {} : { body: JSON.stringify({ roomName }) }),
      signal: AbortSignal.timeout(10000),
    });
    return response.status === 429 ? 'full' : response.status === 204;
  };
  const respond = unlink ? profileUnlinkResponse : profileLinkResponse;
  return respond(request, members, storage, authorize);
}

export function deliverRoomProfiles(storage: RoomStorage, queue: RoomQueue, env: Env) {
  return deliverProfileCredits(storage, queue, async (profileId, credits) => {
    const target = profileTarget(env as Env & ProfileEnv, profileId);
    const response = await target.fetch(PROFILE_INTERNAL_ORIGIN + '/credit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credits),
      signal: AbortSignal.timeout(10000),
    });
    return response.status === 410 ? 'erased' : response.status === 204;
  });
}
