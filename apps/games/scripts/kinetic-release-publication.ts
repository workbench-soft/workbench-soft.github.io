import assert from 'node:assert/strict';
import type { PublicationState } from './kinetic-publication-deploy-policy.ts';

export async function verifyPublicationBoundary(origin: URL, state: PublicationState) {
  async function post(action: string, status: number) {
    const response = await fetch(new URL('/games/profile/kinetic/' + action, origin), {
      method: 'POST',
      headers: { Origin: origin.origin, 'Content-Type': 'application/json' },
      body: '{}',
      cache: 'no-store',
      credentials: 'omit',
      redirect: 'error',
      signal: AbortSignal.timeout(10000),
    });
    assert.equal(response.status, status, 'Publication boundary: ' + action);
    assert.equal(response.headers.get('Set-Cookie'), null, 'Boundary does not issue credentials');
    assert.match(response.headers.get('Cache-Control') ?? '', /no-store/i);
    assert.equal(response.headers.get('Referrer-Policy'), 'no-referrer');
    return response.json() as Promise<unknown>;
  }
  await post('custom-availability', state === 'enabled' ? 403 : 404);
  await post('custom-shared-read', 404);
  assert.deepEqual(await post('community-list', 200), { disabled: true });
  await post('community-moderator-ready', 404);
}
