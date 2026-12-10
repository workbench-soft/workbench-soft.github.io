import { membershipOrigin } from './machine-member-cookie.ts';
import {
  newProfileId,
  parseProfileCredential,
  profileCookie,
  PROFILE_COOKIE,
  PROFILE_PATH,
} from './machine-profile-credential.ts';
import { readCustomOwnerBody } from './machine-custom-owner-body.ts';
import { signedOut } from './machine-profile-http.ts';
import { erasureConfirmationStatus } from './machine-profile-erasure-http.ts';
import { admitProfileCreation } from './machine-profile-creation-router.ts';
import { personalSyncBody } from './machine-profile-personal-route.ts';

const actions = new Set('create redeem read transfer sign-out revoke-others delete personal-sync'.split(' '));
const headers = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };

// Availability probing must not activate the disabled profile service.
export function disabledProfileResponse(request: Request) {
  const path = new URL(request.url).pathname;
  if (path === PROFILE_PATH + '/read' && request.method === 'POST' && membershipOrigin(request))
    return Response.json({ disabled: true }, { headers });
  return new Response('Not found', { status: 404, headers });
}

export async function routeProfile(
  request: Request,
  binding: DurableObjectNamespace,
  admissionSecret?: string,
  erasureEnabled = false,
) {
  const url = new URL(request.url);
  const action = url.pathname.slice(PROFILE_PATH.length + 1);
  if (!url.pathname.startsWith(PROFILE_PATH + '/') || !actions.has(action))
    return new Response('Not found', { status: 404, headers });
  if (action === 'delete' && !erasureEnabled) return new Response('Not found', { status: 404, headers });
  if (request.method !== 'POST' || !membershipOrigin(request))
    return new Response('Forbidden', { status: 403, headers });
  const cookie = profileCookie(request);
  let profileId = cookie?.profileId;
  let body: string | undefined;
  if (action === 'create' || action === 'redeem') {
    if (cookie !== undefined) return new Response('Sign out before switching profiles', { status: 409, headers });
    if (action === 'create') {
      const admitted = await admitProfileCreation(request, binding, admissionSecret);
      if (admitted !== 204)
        return new Response(
          admitted === 429 ? 'Profile creation limit reached. Try again later.' : 'Profile creation unavailable.',
          {
            status: admitted,
            headers: { ...headers, ...(admitted === 429 ? { 'Retry-After': '3600' } : {}) },
          },
        );
      profileId = newProfileId();
    } else {
      const input = await readCustomOwnerBody(request, 1024).catch(() => undefined);
      const code = parseProfileCredential(input?.code);
      if (!code) return new Response('Invalid transfer code', { status: 403, headers });
      profileId = code.profileId;
      body = JSON.stringify({ secret: code.token });
    }
  }
  if (action === 'read' && cookie === undefined) return Response.json({ profileId: null }, { headers });
  if (action === 'personal-sync' && cookie) {
    const checked = await personalSyncBody(request, cookie);
    if (checked instanceof Response) return checked;
    body = checked;
  }
  if (action === 'transfer' || action === 'sign-out' || action === 'revoke-others') {
    const input = request.body ? await readCustomOwnerBody(request, 1024).catch(() => undefined) : {};
    if (!input) return new Response('Invalid profile request', { status: 400, headers });
    const { expectedProfileId } = input;
    if (action !== 'sign-out' && expectedProfileId === undefined)
      return new Response('Expected profile ID required', { status: 400, headers });
    if (expectedProfileId !== undefined && expectedProfileId !== cookie?.profileId)
      return new Response('Profile session changed; refresh before continuing', { status: 409, headers });
  }
  if (action === 'delete') {
    if (!cookie) return new Response('Profile access denied', { status: 403, headers });
    const input = await readCustomOwnerBody(request, 1024).catch(() => undefined);
    const status = erasureConfirmationStatus(input, cookie.profileId);
    if (status !== 204) return new Response('Invalid or stale deletion confirmation', { status, headers });
    body = JSON.stringify({ expectedProfileId: cookie.profileId, confirm: true });
  }
  if (!profileId)
    return action === 'sign-out' ? signedOut() : new Response('Profile access denied', { status: 403, headers });
  url.pathname = PROFILE_PATH + '/' + profileId + '/' + action;
  url.search = '';
  const forwarded = new Headers({ Origin: url.origin });
  if (cookie) forwarded.set('Cookie', PROFILE_COOKIE + '=' + cookie.profileId + '.' + cookie.token);
  if (body) forwarded.set('Content-Type', 'application/json');
  const target = binding.get(binding.idFromName(profileId));
  return target.fetch(new Request(url, { method: 'POST', headers: forwarded, body }));
}
