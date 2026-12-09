import assert from 'node:assert/strict';
import { decodeCommunityCatalog } from '../src/shared/machine-community-summary.ts';
import type { CommunityState } from './kinetic-community-deploy-policy.ts';

const denied = { error: 'Profile access denied' };
const closed = { error: 'Not found' };

// Read-only anonymous probes. No cookies, no profiles and no catalog writes, so the
// check spends no Durable Object write quota (specs/kinetic-room-quota.md).
export async function verifyCommunityBoundary(origin: URL, state: CommunityState) {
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
    assert.equal(response.status, status, 'Community boundary: ' + action);
    assert.equal(response.headers.get('Set-Cookie'), null, 'Community boundary does not issue credentials');
    assert.match(response.headers.get('Cache-Control') ?? '', /no-store/i);
    assert.equal(response.headers.get('Referrer-Policy'), 'no-referrer');
    return response.json() as Promise<unknown>;
  }
  if (state === 'disabled') {
    assert.deepEqual(await post('community-list', 200), { disabled: true });
    assert.deepEqual(await post('community-moderator-ready', 404), closed);
    return { listings: 0 };
  }
  const listings = decodeCommunityCatalog(await post('community-list', 200)).length;
  for (const action of ['community-review', 'community-decide', 'community-submit'])
    assert.deepEqual(await post(action, 403), denied, 'Anonymous ' + action + ' denied');
  assert.deepEqual(await post('community-moderator-ready', 404), closed, 'Moderator readiness closed');
  return { listings };
}
