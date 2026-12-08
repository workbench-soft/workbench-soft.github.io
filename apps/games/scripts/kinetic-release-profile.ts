import assert from 'node:assert/strict';

// Signed-out availability is read-only: no credentials, creation, room
// allocation or deletion. An enabled service must also pass ingress admission.
export async function verifyProfileAvailability(origin: URL) {
  const response = await fetch(new URL('/games/profile/kinetic/read', origin), {
    method: 'POST',
    headers: { Origin: origin.origin },
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(10000),
  });
  assert.equal(response.status, 200, 'Profile availability HTTP');
  assert.equal(response.headers.get('Set-Cookie'), null, 'Availability does not issue credentials');
  assert.match(response.headers.get('Cache-Control') ?? '', /no-store/i);
  const value: unknown = await response.json();
  if (value && typeof value === 'object' && 'disabled' in value) {
    assert.deepEqual(value, { disabled: true });
    return 'disabled';
  }
  assert.deepEqual(value, { profileId: null });
  return 'signed-out';
}
