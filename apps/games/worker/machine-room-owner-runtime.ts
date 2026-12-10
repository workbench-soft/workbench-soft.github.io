import { PROFILE_INTERNAL_ORIGIN } from './machine-profile-internal.ts';
import type { ProfileAuthorizer } from './machine-profile-link.ts';
import { ownerRecoveryResponse } from './machine-owner-recovery.ts';
import { profileTarget, type ProfileEnv } from './machine-room-profile-runtime.ts';
import type { RoomMembers } from './machine-room-members.ts';
import type { RoomStorage } from './machine-room-storage.ts';

// Owner recovery exists only where the guest profile service is enabled.
export function recoverRoomOwner(
  request: Request,
  members: RoomMembers,
  storage: RoomStorage,
  revokeSockets: (participantId: string) => void,
  env?: Env,
) {
  const config = env as (Env & ProfileEnv) | undefined;
  if (config?.PROFILE_API_ENABLED !== '1') return new Response('Not found', { status: 404 });
  const authorize: ProfileAuthorizer = async ({ profileId, token }) => {
    const response = await profileTarget(config, profileId).fetch(PROFILE_INTERNAL_ORIGIN + '/authorize', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token },
      signal: AbortSignal.timeout(10000),
    });
    return response.status === 204;
  };
  return ownerRecoveryResponse(request, members, storage, authorize, revokeSockets);
}
