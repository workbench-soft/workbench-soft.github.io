import type { ProfileCredential } from './machine-profile-credential.ts';
import { PROFILE_INTERNAL_ORIGIN } from './machine-profile-internal.ts';
import { PROFILE_PATH, PROFILE_COOKIE } from './machine-profile-credential.ts';
import { COMMUNITY_OBJECT_NAME, COMMUNITY_ORIGIN, type CommunityAction } from './machine-community-path.ts';

export async function authenticateCommunityProfile(binding: DurableObjectNamespace, credential: ProfileCredential) {
  const stub = binding.get(binding.idFromName(credential.profileId));
  const response = await stub.fetch(
    new Request(PROFILE_INTERNAL_ORIGIN + '/authorize', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + credential.token },
    }),
  );
  return response.status === 204;
}

export function ownerRevision(
  request: Request,
  binding: DurableObjectNamespace,
  credential: ProfileCredential,
  revisionId: string,
) {
  const origin = new URL(request.url).origin;
  const stub = binding.get(binding.idFromName(credential.profileId));
  return stub.fetch(
    new Request(origin + PROFILE_PATH + '/' + credential.profileId + '/custom-read', {
      method: 'POST',
      headers: {
        Origin: origin,
        'Content-Type': 'application/json',
        Cookie: PROFILE_COOKIE + '=' + credential.profileId + '.' + credential.token,
      },
      body: JSON.stringify({ expectedProfileId: credential.profileId, revisionId }),
    }),
  );
}

// Only sanitized, trusted internal arguments are forwarded. No bearer tokens, cookies or query strings.
export function forwardCommunity(binding: DurableObjectNamespace, action: CommunityAction, body: object) {
  return binding.get(binding.idFromName(COMMUNITY_OBJECT_NAME)).fetch(
    new Request(COMMUNITY_ORIGIN + '/' + action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  );
}
