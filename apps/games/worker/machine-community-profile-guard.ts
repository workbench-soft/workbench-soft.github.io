import { PROFILE_ACCESS_KEY, decodeProfileAccess } from './machine-profile-access.ts';
import { PROFILE_ERASURE_KEY } from './machine-profile-erasure-marker.ts';
import { PROFILE_INTERNAL_ORIGIN } from './machine-profile-internal.ts';
import { COMMUNITY_ORIGIN, COMMUNITY_OBJECT_NAME } from './machine-community-path.ts';
import { validProfileId } from './machine-profile-credential.ts';
import type { RoomStorage } from './machine-room-storage.ts';

export const PROFILE_COMMUNITY_STATUS = PROFILE_INTERNAL_ORIGIN + '/community-status';
export const COMMUNITY_ERASE_PATH = '/erase-profile';
export type CommunityProfileStatus = 'active' | 'erased' | 'missing';
export type CommunityProfileGuard = (id: string) => Promise<CommunityProfileStatus>;

// Read-only, intentionally outside the profile queue. A deletion holding that
// queue can wait on catalog cleanup without creating a circular queue dependency.
export async function communityProfileStatus(request: Request, storage: RoomStorage) {
  if (request.url !== PROFILE_COMMUNITY_STATUS || request.method !== 'POST')
    return new Response(null, { status: 404 });
  const entries = await storage.get([PROFILE_ACCESS_KEY, PROFILE_ERASURE_KEY]);
  if (entries.has(PROFILE_ERASURE_KEY)) return new Response(null, { status: 410 });
  return new Response(null, { status: decodeProfileAccess(entries.get(PROFILE_ACCESS_KEY)) ? 204 : 404 });
}

export function communityProfileGuard(binding: DurableObjectNamespace): CommunityProfileGuard {
  return async (id) => {
    if (!validProfileId(id)) throw Error('Invalid profile identity.');
    const response = await binding.get(binding.idFromName(id)).fetch(PROFILE_COMMUNITY_STATUS, {
      method: 'POST',
      signal: AbortSignal.timeout(10_000),
    });
    if (response.status === 204) return 'active';
    if (response.status === 410) return 'erased';
    if (response.status === 404) return 'missing';
    throw Error('Profile status unavailable.');
  };
}

export async function eraseProfileCommunity(binding: DurableObjectNamespace, profileId: string) {
  const target = binding.get(binding.idFromName(COMMUNITY_OBJECT_NAME));
  const response = await target.fetch(COMMUNITY_ORIGIN + COMMUNITY_ERASE_PATH, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ profileId }),
    signal: AbortSignal.timeout(30_000),
  });
  if (response.status !== 204) throw Error('Community erasure not confirmed.');
}
