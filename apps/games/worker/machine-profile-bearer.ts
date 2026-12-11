import { PROFILE_COOKIE, PROFILE_PATH, parseProfileCredential } from './machine-profile-credential.ts';

export const BEARER_MODE = 'X-Kinetic-Credential';
export const CREDENTIAL_HEADER = 'Kinetic-Profile-Credential';
const ACTIONS = new Set('create redeem read transfer sign-out revoke-others delete personal-sync'.split(' '));
const NATIVE_ORIGINS = new Set(['capacitor://localhost', 'https://localhost', 'http://localhost']);
const headers = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };
const refuse = (status: number, text: string) => new Response(text, { status, headers });

// Native apps keep the profile credential in Keystore/Keychain and send it as a bearer token.
// Browsers cannot add these headers cross-origin without a CORS preflight, and the Worker grants none.
export function bearerProfileRequest(request: Request): Request | Response | undefined {
  if (!request.headers.has(BEARER_MODE)) return;
  const url = new URL(request.url);
  const action = url.pathname.slice(PROFILE_PATH.length + 1);
  if (request.headers.get(BEARER_MODE) !== 'bearer') return refuse(400, 'Unsupported credential mode');
  if (!url.pathname.startsWith(PROFILE_PATH + '/') || !ACTIONS.has(action)) return refuse(404, 'Not found');
  const origin = request.headers.get('Origin');
  if (request.headers.has('Cookie') || (origin !== null && !NATIVE_ORIGINS.has(origin)))
    return refuse(403, 'Forbidden');
  const next = new Headers(request.headers);
  const auth = next.get('Authorization');
  next.delete(BEARER_MODE);
  next.delete('Authorization');
  next.set('Origin', url.origin);
  if (auth !== null) {
    const credential = auth.startsWith('Bearer ') ? parseProfileCredential(auth.slice(7)) : undefined;
    if (!credential) return refuse(401, 'Invalid profile credential');
    next.set('Cookie', PROFILE_COOKIE + '=' + credential.profileId + '.' + credential.token);
  }
  return new Request(request, { headers: next });
}

// Turn the profile Set-Cookie into a header the native app stores; an empty value clears it.
export function bearerProfileResponse(response: Response): Response {
  const cookies = response.headers.getSetCookie();
  const profile = cookies.find((value) => value.startsWith(PROFILE_COOKIE + '='));
  if (profile === undefined) return response;
  const next = new Headers(response.headers);
  next.delete('Set-Cookie');
  for (const value of cookies) if (value !== profile) next.append('Set-Cookie', value);
  const value = profile.slice(PROFILE_COOKIE.length + 1).split(';')[0];
  next.set(CREDENTIAL_HEADER, parseProfileCredential(value) ? value : '');
  next.set('Cache-Control', 'no-store');
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers: next });
}

export async function withBearerProfile<R extends Request>(request: R, handle: (request: R) => Promise<Response>) {
  const bearer = bearerProfileRequest(request);
  if (bearer instanceof Response) return bearer;
  if (!bearer) return handle(request);
  // Workers copy the incoming cf properties when a Request is rebuilt from another Request.
  return bearerProfileResponse(await handle(bearer as R));
}

export function bearerWorker<R extends Request, E>(worker: { fetch(request: R, env: E): Promise<Response> }) {
  return { fetch: (request: R, env: E) => withBearerProfile(request, (next) => worker.fetch(next, env)) };
}
