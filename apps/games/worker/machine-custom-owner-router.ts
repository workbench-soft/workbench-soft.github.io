import { membershipOrigin } from './machine-member-cookie.ts';
import { PROFILE_COOKIE, PROFILE_PATH, profileCookie } from './machine-profile-credential.ts';
import { customOwnerAction, ownerError } from './machine-custom-owner-path.ts';
import { PRIVATE_MISSION_BYTES } from '../src/shared/machine-custom-draft-import.ts';

export async function routeCustomOwner(request: Request, binding: DurableObjectNamespace, enabled: boolean) {
  const url = new URL(request.url);
  const action = customOwnerAction(url.pathname);
  if (!enabled || !action) return ownerError(404, 'Not found');
  if (request.method !== 'POST' || !membershipOrigin(request)) return ownerError(403, 'Forbidden');
  const credential = profileCookie(request);
  if (!credential) return ownerError(403, 'Profile access denied');
  if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json')
    return ownerError(415, 'Expected JSON');
  const length = request.headers.get('Content-Length');
  if (length !== null && (!/^\d+$/.test(length) || Number(length) > PRIVATE_MISSION_BYTES))
    return ownerError(413, 'Submission too large');
  url.pathname = PROFILE_PATH + '/' + credential.profileId + '/' + action;
  url.search = '';
  const forwarded = new Request(url, request);
  // Forward the body stream for bounded reading after actual authentication.
  for (const name of [...forwarded.headers.keys()]) forwarded.headers.delete(name);
  forwarded.headers.set('Origin', url.origin);
  forwarded.headers.set('Content-Type', 'application/json');
  forwarded.headers.set('Cookie', PROFILE_COOKIE + '=' + credential.profileId + '.' + credential.token);
  return binding.get(binding.idFromName(credential.profileId)).fetch(forwarded);
}
