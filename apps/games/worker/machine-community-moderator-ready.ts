import { membershipOrigin } from './machine-member-cookie.ts';
import { profileCookie } from './machine-profile-credential.ts';
import { readCustomOwnerBody } from './machine-custom-owner-body.ts';
import { CUSTOM_OWNER_HEADERS, ownerError } from './machine-custom-owner-path.ts';
import { MODERATOR_READY_PATH, moderatorReadinessEnabled, type CommunityEnv } from './machine-community-path.ts';
import { authenticateCommunityProfile } from './machine-community-forward.ts';

export async function moderatorReadiness(request: Request, binding: DurableObjectNamespace, env: CommunityEnv) {
  const denied = () => ownerError(404, 'Not found');
  if (
    new URL(request.url).pathname !== MODERATOR_READY_PATH ||
    !moderatorReadinessEnabled(env) ||
    request.method !== 'POST' ||
    !membershipOrigin(request) ||
    request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json'
  )
    return denied();
  const credential = profileCookie(request);
  if (!credential || credential.profileId !== env.COMMUNITY_MODERATOR_PROFILE_ID) return denied();
  try {
    const body = await readCustomOwnerBody(request, 1024);
    if (Object.keys(body).length !== 1 || body.expectedProfileId !== credential.profileId) return denied();
    if (!(await authenticateCommunityProfile(binding, credential))) return denied();
    return Response.json({ ready: true }, { headers: CUSTOM_OWNER_HEADERS });
  } catch {
    return denied();
  }
}
