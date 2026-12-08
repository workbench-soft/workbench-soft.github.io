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
  // Forward only the body stream and required headers; the owner object bounds
  // the read before entering its authenticated profile queue.
  const forwarded = new Request(new Request(url, request), {
    headers: {
      Origin: url.origin,
      'Content-Type': 'application/json',
      Cookie: PROFILE_COOKIE + '=' + credential.profileId + '.' + credential.token,
    },
  });
  return binding.get(binding.idFromName(credential.profileId)).fetch(forwarded);
}
