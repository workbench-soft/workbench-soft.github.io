import assert from 'node:assert/strict';
import { verifyRelease, verifyReleasePages } from './kinetic-release-http.ts';
import { verifyPublicationBoundary } from './kinetic-release-publication.ts';
import { verifyPublicationLifecycle } from './kinetic-release-publication-lifecycle.ts';
import type { PublicationState } from './kinetic-publication-deploy-policy.ts';
import { requireLiveRunner } from './kinetic-live-guard.ts';

requireLiveRunner();

const origin = new URL('https://games.workbench-soft.com');

export async function verifyDeployedPublication(
  publication: { target: PublicationState; activating: boolean },
  expected: string | undefined,
) {
  assert.ok(expected && /^[a-f0-9]{40}$/.test(expected), 'Exact publication release required');
  await verifyRelease(origin, expected);
  await verifyReleasePages(origin, expected);
  await verifyPublicationBoundary(origin, publication.target);
  console.info(
    'KINETIC_PUBLICATION_DEPLOYMENT',
    JSON.stringify({ private: publication.target, community: 'disabled' }),
  );
  if (!publication.activating) return;
  await verifyPublicationLifecycle((action, body, cookie) =>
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
  await verifyPublicationBoundary(origin, 'enabled');
  await verifyRelease(origin, expected);
  const release = expected;
  const evidence = { release, disposableProfiles: 1, shareRoles: 3, rotated: true, revoked: true, erased: true };
  console.info('KINETIC_PUBLICATION_ACTIVATION', JSON.stringify(evidence));
}
