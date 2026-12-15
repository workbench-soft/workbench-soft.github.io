import assert from 'node:assert/strict';
import { verifyRelease, verifyReleasePages } from './kinetic-release-http.ts';
import { openPeer, until, type SmokePeer } from './kinetic-release-peer.ts';
import { multiPeerRecovery } from './kinetic-n05-recovery-smoke.ts';
import { probeRoomAdmission, probeRoomUpgrade } from './kinetic-release-upgrade.ts';
import { requireLiveRunner } from './kinetic-live-guard.ts';
import { verifySoundtrackCdn } from './kinetic-soundtrack-cdn.ts';

const origin = new URL(process.env.KINETIC_TEST_ORIGIN ?? 'http://127.0.0.1:8787');
assert.ok(
  origin.origin === 'https://games.workbench-soft.com' ||
    (origin.protocol === 'http:' && origin.hostname === '127.0.0.1'),
  'Use the deployed Games origin or the isolated loopback Worker',
);
assert.equal(origin.href, origin.origin + '/');
const expected = process.env.KINETIC_EXPECTED_COMMIT;
const release = await verifyRelease(origin, expected);
await verifyReleasePages(origin, release);
// Each deploy checks HTTP only. Rooms write Durable Object rows, so they run in the daily sweep.
if (process.env.KINETIC_SMOKE_ROOMS === '0') {
  if (origin.origin === 'https://games.workbench-soft.com')
    console.info('KINETIC_SOUNDTRACK_CDN', JSON.stringify(await verifySoundtrackCdn()));
  console.info('KINETIC_RELEASE_SMOKE', JSON.stringify({ origin: origin.origin, release, http: true }));
  process.exit(0);
}
requireLiveRunner(origin.origin);

const endpoint = new URL('/games/ws/machine/' + crypto.randomUUID().replaceAll('-', '').slice(0, 24), origin);
endpoint.protocol = origin.protocol === 'https:' ? 'wss:' : 'ws:';
endpoint.searchParams.set('frameAck', '1');
const all: SmokePeer[] = [];

async function join() {
  const peer = openPeer(endpoint);
  all.push(peer);
  try {
    await until([peer], () => !!peer.state, 'initial authoritative snapshot');
  } catch (error) {
    peer.socket.close();
    const [upgrade, admission] = await Promise.all([probeRoomUpgrade(endpoint), probeRoomAdmission(endpoint)]);
    console.error('KINETIC_UPGRADE_DIAGNOSTIC', JSON.stringify({ upgrade, admission }));
    throw error;
  }
  return peer;
}

try {
  const a = await join();
  const b = await join();
  await until([a, b], () => a.count === 2 && b.count === 2, 'two sockets');
  a.send('level', { level: -1 });
  await until([a, b], () => a.state?.level === -1 && b.state?.level === -1, 'sandbox');
  a.send('play');
  await until([a, b], () => a.frames >= 4 && b.frames >= 4, 'shared frames');
  a.send('pause');
  await until([a, b], () => a.state?.phase === 'paused' && b.state?.phase === 'paused', 'pause');
  const paused = a.state!;
  assert.ok(paused.runId, 'Run identity');
  assert.ok(paused.live?.length, 'Paused authoritative bodies');
  assert.equal(b.state?.runId, paused.runId);
  assert.deepEqual(b.state?.live, paused.live);
  b.socket.close(1000);
  await until([a], () => a.count === 1, 'disconnect');
  const resumed = await join();
  assert.equal(resumed.state?.phase, 'paused');
  assert.equal(resumed.state?.runId, paused.runId);
  assert.deepEqual(resumed.state?.live, paused.live);
  a.send('reset');
  await until([a, resumed], () => a.state?.phase === 'edit' && resumed.state?.phase === 'edit', 'reset');
  assert.equal(a.state?.runId, undefined);
  assert.equal(resumed.state?.runId, undefined);
  assert.deepEqual(a.state?.live, resumed.state?.live);
  const recoveryCounts = await multiPeerRecovery(origin);
  if (expected) assert.equal(await verifyRelease(origin, expected), release);
  console.info(
    'KINETIC_RELEASE_SMOKE',
    JSON.stringify({
      origin: origin.origin,
      release,
      http: true,
      asset: true,
      profileNoticePage: true,
      sockets: 2,
      resume: true,
      recoveryCounts,
    }),
  );
} finally {
  for (const peer of all) peer.socket.close();
}
