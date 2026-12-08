import assert from 'node:assert/strict';

const origin = 'http://127.0.0.1:8787';
const profileRoot = '/games/profile/kinetic/';
const roomRoot = '/games/ws/machine-private/';

export async function post(path: string, body?: object, credential?: string, site = origin, source = '192.0.2.1') {
  // Never use production or another configurable host for destructive tests.
  assert.ok(path.startsWith(profileRoot) || path.startsWith(roomRoot), 'Expected isolated Kinetic route');
  return fetch(origin + path, {
    method: 'POST',
    headers: {
      Origin: site,
      'Content-Type': 'application/json',
      'CF-Connecting-IP': source,
      ...(credential ? { Cookie: credential } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
  });
}

export function status(response: Response, expected: number, operation: string) {
  assert.equal(response.status, expected, operation);
}

export async function json(response: Response) {
  const value: unknown = await response.json();
  assert.ok(value && typeof value === 'object' && !Array.isArray(value), 'Expected response object');
  return value as Record<string, unknown>;
}

function cookie(response: Response, name: string) {
  const value = response.headers.get('Set-Cookie')?.split(';')[0];
  assert.ok(value?.startsWith(name + '='), 'Expected issued cookie');
  return value!;
}

export const profilePost = (action: string, body?: object, credential?: string) =>
  post(profileRoot + action, body, credential);

export type Profile = { id: string; credential: string };
export type Workshop = { path: string; credential: string };

export async function createProfile(): Promise<Profile> {
  const response = await profilePost('create');
  status(response, 201, 'Create profile');
  const { profileId } = await json(response);
  assert.ok(typeof profileId === 'string' && /^[a-f0-9]{32}$/.test(profileId), 'Expected profile identity');
  return { id: profileId, credential: cookie(response, 'kinetic_profile_v1') };
}

export async function createWorkshop(): Promise<Workshop> {
  const response = await post(roomRoot + 'create');
  status(response, 201, 'Create private workshop');
  const { room } = await json(response);
  assert.ok(typeof room === 'string' && /^[a-f0-9]{24}$/.test(room), 'Expected workshop identity');
  return { path: roomRoot + room, credential: cookie(response, 'kinetic_member_v1') };
}

export async function link(workshop: Workshop, profile: Profile) {
  return post(
    workshop.path + '/profile-link',
    { expectedProfileId: profile.id },
    workshop.credential + '; ' + profile.credential,
  );
}

export async function credits(workshop: Workshop) {
  const response = await post(workshop.path + '/credits', undefined, workshop.credential);
  status(response, 200, 'Read retained workshop credits');
  return json(response);
}

export async function issueTransfer(profile: Profile) {
  const response = await profilePost('transfer', { expectedProfileId: profile.id }, profile.credential);
  status(response, 200, 'Issue transfer');
  const { code } = await json(response);
  assert.ok(typeof code === 'string', 'Expected transfer code');
  return code;
}

export async function redeemTransfer(code: string) {
  const response = await profilePost('redeem', { code });
  status(response, 201, 'Redeem second device');
  return cookie(response, 'kinetic_profile_v1');
}

export async function expectRevoked(profile: Profile, secondDevice: string, transfer: string) {
  status(await profilePost('read', undefined, profile.credential), 403, 'Original device revoked');
  status(await profilePost('read', undefined, secondDevice), 403, 'Second device revoked');
  status(await profilePost('redeem', { code: transfer }), 403, 'Outstanding transfer revoked');
}
