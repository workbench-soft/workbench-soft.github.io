import { membershipOrigin } from './machine-member-cookie.ts';
import { CUSTOM_OWNER_HEADERS, ownerError } from './machine-custom-owner-path.ts';
import { readCustomOwnerBody } from './machine-custom-owner-body.ts';
import { CUSTOM_SHARE_INTERNAL_PATH, CUSTOM_SHARE_PATH, parseCustomShareCode } from './machine-custom-share-code.ts';
import { PROFILE_INTERNAL_ORIGIN } from './machine-profile-internal.ts';
import type { CustomShareStore } from './machine-custom-share-store.ts';
import { validToken } from './machine-member-capability.ts';

function unavailable() {
  return ownerError(404, 'Shared revision unavailable');
}

// A guest sends the capability only in a bounded same-origin POST body.
// Forward only the secret, not guest cookies, URL query or other headers.
export async function routeCustomShare(request: Request, binding: DurableObjectNamespace, enabled: boolean) {
  if (!enabled || new URL(request.url).pathname !== CUSTOM_SHARE_PATH) return unavailable();
  if (request.method !== 'POST' || !membershipOrigin(request)) return ownerError(403, 'Forbidden');
  if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json')
    return ownerError(415, 'Expected JSON');
  let body;
  try {
    body = await readCustomOwnerBody(request, 1024);
  } catch {
    return unavailable();
  }
  const credential = Object.keys(body).length === 1 ? parseCustomShareCode(body.code) : undefined;
  if (!credential) return unavailable();
  const forwarded = new Request(PROFILE_INTERNAL_ORIGIN + CUSTOM_SHARE_INTERNAL_PATH, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: credential.token }),
  });
  return binding.get(binding.idFromName(credential.profileId)).fetch(forwarded);
}

export async function sharedRevisionResponse(request: Request, shares: CustomShareStore) {
  const url = new URL(request.url);
  if (
    url.origin !== PROFILE_INTERNAL_ORIGIN ||
    url.pathname !== CUSTOM_SHARE_INTERNAL_PATH ||
    request.method !== 'POST'
  )
    return unavailable();
  try {
    const body = await readCustomOwnerBody(request, 1024);
    if (Object.keys(body).length !== 1 || !validToken(body.token)) return unavailable();
    const revision = await shares.read(body.token);
    return revision ? Response.json({ mode: 'player', revision }, { headers: CUSTOM_OWNER_HEADERS }) : unavailable();
  } catch {
    return unavailable();
  }
}
