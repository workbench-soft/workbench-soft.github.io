import assert from 'node:assert/strict';
import { verifyRelease } from './kinetic-release-http.ts';
import { openPeer, until } from './kinetic-release-peer.ts';
import { probeRoomAdmission, probeRoomUpgrade } from './kinetic-release-upgrade.ts';
import { requireLiveRunner } from './kinetic-live-guard.ts';

requireLiveRunner();

// One disposable public room, one peer, no edits or credentials. This diagnoses
// the currently served release without deploying or claiming full acceptance.
const origin = new URL('https://games.workbench-soft.com');
const release = await verifyRelease(origin);
assert.match(release ?? '', /^[a-f0-9]{40}$/, 'Published release identity');
const endpoint = new URL('/games/ws/machine/' + crypto.randomUUID().replaceAll('-', '').slice(0, 24), origin);
endpoint.protocol = 'wss:';
endpoint.searchParams.set('frameAck', '1');
const peer = openPeer(endpoint);
try {
  await until([peer], () => !!peer.state && peer.count === 1, 'initial authoritative snapshot');
} catch (error) {
  peer.socket.close();
  const [upgrade, admission] = await Promise.all([probeRoomUpgrade(endpoint), probeRoomAdmission(endpoint)]);
  console.error('KINETIC_LIVE_TRANSPORT_FAILURE', JSON.stringify({ release, upgrade, admission }));
  throw error;
} finally {
  peer.socket.close();
  const observed = await verifyRelease(origin);
  console.info('KINETIC_LIVE_TRANSPORT_RELEASES', JSON.stringify({ before: release, after: observed }));
  assert.equal(observed, release, 'Release changed during diagnostic; evidence is inconclusive');
}
console.info('KINETIC_LIVE_TRANSPORT', JSON.stringify({ release, initialSnapshot: true, peers: 1 }));
