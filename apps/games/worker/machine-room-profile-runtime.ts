import { PROFILE_INTERNAL_ORIGIN } from './machine-profile-internal.ts';
import type { RoomStorage } from './machine-room-storage.ts';
import type { RoomMembers } from './machine-room-members.ts';
import type { RoomQueue } from './machine-room-queue.ts';
import { profileLinkResponse, type ProfileAuthorizer } from './machine-profile-link.ts';
import { profileUnlinkResponse } from './machine-profile-unlink.ts';
import { deliverProfileCredits } from './machine-profile-delivery.ts';
import {
  PROFILE_ROOM_REGISTER_PATH,
  validRoomObjectId,
  type ProfileRoomRegistration,
} from './machine-profile-room-index.ts';
import type { ProfileCredential } from './machine-profile-credential.ts';

type ProfileEnv = { PROFILES?: DurableObjectNamespace; PROFILE_API_ENABLED?: string };
function profileTarget(env: ProfileEnv, profileId: string) {
  const namespace = env.PROFILES;
  if (!namespace) throw Error('Profile service unavailable');
  return namespace.get(namespace.idFromName(profileId));
}

export function linkRoomProfile(
  request: Request,
  members: RoomMembers,
  storage: RoomStorage,
  env: Env,
  roomId?: string,
) {
  const config = env as Env & ProfileEnv;
  if (config.PROFILE_API_ENABLED !== '1') return new Response('Not found', { status: 404 });
  const authorize: ProfileAuthorizer = async ({ profileId, token }) => {
    const response = await profileTarget(config, profileId).fetch(PROFILE_INTERNAL_ORIGIN + '/authorize', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token },
      signal: AbortSignal.timeout(10000),
    });
    return response.status === 204;
  };
  if (new URL(request.url).pathname.endsWith('/profile-unlink'))
    return profileUnlinkResponse(request, members, storage, authorize);
  const register = async ({ profileId, token }: ProfileCredential): Promise<ProfileRoomRegistration> => {
    if (!validRoomObjectId(roomId)) throw Error('Missing workshop identity');
    const response = await profileTarget(config, profileId).fetch(
      PROFILE_INTERNAL_ORIGIN + PROFILE_ROOM_REGISTER_PATH,
      {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomId }),
        signal: AbortSignal.timeout(10000),
      },
    );
    if (response.status === 204) return 'registered';
    if (response.status === 403) return 'denied';
    if (response.status === 429) return 'full';
    throw Error('Profile room registration unavailable');
  };
  return profileLinkResponse(request, members, storage, authorize, register);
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
