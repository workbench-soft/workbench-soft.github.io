import assert from 'node:assert/strict';
import { openCreditPeer, waitForCreditPeer } from './kinetic-profile-acceptance-credit-peer.ts';
import type { Workshop } from './kinetic-profile-acceptance-http.ts';

type Peer = ReturnType<typeof openCreditPeer>;

// Exercise a fresh connection after the entire room empties, then a second
// real victory on the same version. This is reconnect, not forced DO eviction.
export async function verifyRepeatedVictory(room: Workshop, active: Peer, peers: Peer[]) {
  const before = await waitForCreditPeer(active, (state) => state.won, 'first saved victory');
  for (const peer of peers) peer.close();
  const restored = openCreditPeer(room);
  peers.push(restored);
  const recovered = await waitForCreditPeer(restored, (_, count) => count === 1, 'all peers left and owner rejoined');
  assert.equal(recovered.rev, before.rev, 'Reconnection retains the committed revision');
  assert.equal(recovered.level, before.level, 'Reconnection retains the mission');
  assert.deepEqual(recovered.design, before.design, 'Reconnection retains the saved mechanism');
  assert.equal(recovered.won, true, 'Reconnection retains the victory');
  assert.equal(recovered.roomCompleted, 1);
  restored.send({ t: 'play' });
  const replayed = await waitForCreditPeer(
    restored,
    (state) => state.won && state.rev > recovered.rev,
    'second authoritative victory',
  );
  assert.equal(replayed.roomCompleted, 1, 'Repeated victory cannot increment the shared completion count');
  assert.deepEqual(replayed.design, before.design);
}
