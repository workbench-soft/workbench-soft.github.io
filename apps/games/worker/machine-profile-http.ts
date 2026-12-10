import { membershipOrigin } from './machine-member-cookie.ts';
import { profileCookie, profileCookieHeader, validProfileId } from './machine-profile-credential.ts';
import { readPrivateBody } from './machine-private-body.ts';
import type { ProfileSessions } from './machine-profile-sessions.ts';
import type { ProfileProgress } from './machine-profile-progress.ts';
import type { ProfilePersonal } from './machine-profile-personal.ts';
import { personalSyncResponse } from './machine-profile-personal-http.ts';

const headers = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };
const denied = () => new Response('Profile access denied', { status: 403, headers });
export const signedOut = () =>
  new Response(null, { status: 204, headers: { ...headers, 'Set-Cookie': profileCookieHeader() } });

export async function profileResponse(
  request: Request,
  profileId: string,
  action: string,
  sessions: ProfileSessions,
  progress: ProfileProgress,
  erasureEnabled = false,
  personal?: ProfilePersonal,
) {
  if (!validProfileId(profileId) || request.method !== 'POST' || !membershipOrigin(request)) return denied();
  const credential = profileCookie(request);
  const issue = (token: string) =>
    Response.json(
      { profileId },
      { status: 201, headers: { ...headers, 'Set-Cookie': profileCookieHeader({ profileId, token }) } },
    );
  if (action === 'create' || action === 'redeem') {
    if (credential !== undefined) return new Response('Sign out before switching profiles', { status: 409, headers });
    const token =
      action === 'create' ? await sessions.create() : await sessions.redeem((await readPrivateBody(request)).secret);
    return token ? issue(token) : denied();
  }
  if (action === 'sign-out') {
    if (credential?.profileId === profileId) await sessions.signOut(credential.token);
    return signedOut();
  }
  if (credential?.profileId !== profileId || !(await sessions.authenticate(credential.token))) return denied();
  if (action === 'read')
    return Response.json(
      { profileId, credits: await progress.read(), ...(erasureEnabled ? { deletionEnabled: true } : {}) },
      { headers },
    );
  if (action === 'personal-sync' && personal) return personalSyncResponse(request, personal);
  if (action === 'transfer') {
    const transfer = await sessions.transfer(credential.token);
    return transfer
      ? Response.json({ code: profileId + '.' + transfer.secret, expiresAt: transfer.expiresAt }, { headers })
      : new Response('Profile session limit reached', { status: 429, headers });
  }
  if (action === 'revoke-others') {
    return (await sessions.revokeOthers(credential.token)) ? new Response(null, { status: 204, headers }) : denied();
  }
  return new Response('Not found', { status: 404, headers });
}
