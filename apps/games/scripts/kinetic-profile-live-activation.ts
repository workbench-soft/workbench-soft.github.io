import assert from 'node:assert/strict';
import { verifyRelease, verifyReleasePages } from './kinetic-release-http.ts';
import { verifyProfileAvailability } from './kinetic-release-profile.ts';
import { verifyProfileRevocation } from './kinetic-profile-live-revocation.ts';
import { requireLiveRunner } from './kinetic-live-guard.ts';

requireLiveRunner();

const origin = new URL('https://games.workbench-soft.com');

export async function verifyLiveProfileActivation(expected: string | undefined) {
  assert.ok(expected && /^[a-f0-9]{40}$/.test(expected), 'Exact release required for activation smoke');
  await verifyRelease(origin, expected);
  await verifyReleasePages(origin, expected);
  assert.equal(await verifyProfileAvailability(origin), 'signed-out', 'Profile ingress enabled');
  await verifyProfileRevocation((action, body, cookie) =>
    fetch(new URL('/games/profile/kinetic/' + action, origin), {
      method: 'POST',
      headers: {
        Origin: origin.origin,
        'Content-Type': 'application/json',
        ...(cookie ? { Cookie: cookie } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
    }),
  );
  await verifyRelease(origin, expected);
  console.info(
    'KINETIC_PROFILE_ACTIVATION',
    JSON.stringify({ release: expected, disposableProfiles: 1, devicesRevoked: 2, transferRevoked: true }),
  );
}
