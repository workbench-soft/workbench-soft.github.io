import { membershipOrigin } from './machine-member-cookie.ts';
import { profileCookie, profileCookieHeader, validProfileId } from './machine-profile-credential.ts';
import { readCustomOwnerBody } from './machine-custom-owner-body.ts';
import type { ProfileErasure } from './machine-profile-erasure.ts';
import type { RoomQueue } from './machine-room-queue.ts';

type ErasureEnv = { PROFILE_API_ENABLED?: string; PROFILE_ERASURE_ENABLED?: string };
export const profileErasureEnabled = (env: ErasureEnv) =>
  env.PROFILE_API_ENABLED === '1' && env.PROFILE_ERASURE_ENABLED === '1';

const headers = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };
const denied = () => new Response('Profile access denied', { status: 403, headers });

export function erasureConfirmationStatus(body: Record<string, unknown> | undefined, profileId: string) {
  if (!body || Object.keys(body).length !== 2 || body.confirm !== true || !validProfileId(body.expectedProfileId))
    return 400;
  return body.expectedProfileId === profileId ? 204 : 409;
}

export async function profileErasureResponse(
  request: Request,
  profileId: string,
  erasure: ProfileErasure,
  queue: RoomQueue,
) {
  if (!validProfileId(profileId) || request.method !== 'POST' || !membershipOrigin(request)) return denied();
  const credential = profileCookie(request);
  if (credential?.profileId !== profileId) return denied();
  const body = await readCustomOwnerBody(request, 1024).catch(() => undefined);
  const status = erasureConfirmationStatus(body, profileId);
  if (status !== 204) return new Response('Invalid or stale deletion confirmation', { status, headers });
  try {
    // Only durable revocation holds the authoritative queue. The alarm
    // completes distributed cleanup without holding that queue.
    if (!(await queue.run(() => erasure.revoke(credential.token, profileId)))) return denied();
    return Response.json(
      { status: 'deletion-requested' },
      { status: 202, headers: { ...headers, 'Set-Cookie': profileCookieHeader() } },
    );
  } catch {
    return new Response('Profile deletion unavailable', { status: 503, headers });
  }
}
