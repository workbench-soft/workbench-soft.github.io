import assert from 'node:assert/strict';
import { openPeer, until, type SmokePeer } from './kinetic-release-peer.ts';

// Use a fresh disposable room for the entire 2/4/12-socket matrix.
export async function multiPeerRecovery(origin: URL) {
  const endpoint = new URL('/games/ws/machine/' + crypto.randomUUID().replaceAll('-', '').slice(0, 24), origin);
  endpoint.protocol = origin.protocol === 'https:' ? 'wss:' : 'ws:';
  endpoint.searchParams.set('frameAck', '1');
  const all: SmokePeer[] = [];
  const active: SmokePeer[] = [];
  async function join() {
    const peer = openPeer(endpoint);
    all.push(peer);
    await until([peer], () => !!peer.state, 'recovery peer snapshot');
    active.push(peer);
    return peer;
  }

  try {
    const owner = await join();
    owner.send('level', { level: -1 });
    await until([owner], () => owner.state?.level === -1, 'isolated recovery sandbox');
    owner.send('play');
    await until([owner], () => owner.state?.phase === 'running' && owner.frames >= 4, 'initial running simulation');
    const runId = owner.state?.runId;
    assert.ok(runId, 'Authoritative run identity');
    const counts: number[] = [];
    for (const count of [2, 4, 12]) {
      while (active.length < count) await join();
      await until(active, () => active.every((peer) => peer.count === count && peer.frames >= 4), 'active fanout');
      assert.ok(active.every((peer) => peer.state?.runId === runId && peer.state?.phase === 'running'));

      const leaving = active.pop()!;
      leaving.socket.close(1000, 'Recovery smoke disconnect');
      const frames = owner.frames;
      await until(
        active,
        () => active.every((peer) => peer.count === count - 1) && owner.frames > frames,
        'healthy simulation continues after disconnect',
      );
      assert.equal(owner.state?.phase, 'running');
      const returned = await join();
      assert.equal(returned.state?.runId, runId);
      assert.equal(returned.state?.phase, 'running');
      await until(
        active,
        () => active.every((peer) => peer.count === count) && returned.frames >= 4,
        'rejoined fanout',
      );
      counts.push(count);
    }

    owner.send('pause');
    await until(active, () => active.every((peer) => peer.state?.phase === 'paused'), 'durable pause fanout');
    const paused = owner.state!;
    assert.equal(paused.runId, runId);
    for (const peer of active) {
      assert.equal(peer.state?.runId, runId);
      assert.deepEqual(peer.state?.live, paused.live);
      assert.deepEqual(peer.state?.runControl, paused.runControl);
    }
    // Observe server-side departure counts before closing the final socket.
    // Local close handshakes may complete later than the authoritative removal.
    while (active.length > 1) {
      const leaving = active.pop()!;
      leaving.socket.close(1000, 'Recovery smoke departure');
      await until([owner], () => owner.count === active.length, 'paused peer departure');
      assert.equal(owner.state?.phase, 'paused');
    }
    active.pop();
    owner.socket.close(1000, 'Recovery smoke room empty');
    await until([], () => owner.socket.readyState === WebSocket.CLOSED, 'final peer closed');
    const reopened = await join();
    await until(active, () => reopened.count === 1, 'empty room reopened');
    assert.equal(reopened.state?.phase, 'paused');
    assert.equal(reopened.state?.runId, runId);
    assert.deepEqual(reopened.state?.live, paused.live);
    assert.deepEqual(reopened.state?.runControl, paused.runControl);
    reopened.send('reset');
    await until(active, () => reopened.state?.phase === 'edit', 'reset reopened room');
    console.info(
      'KINETIC_N05_RECOVERY_SMOKE',
      JSON.stringify({ counts, rejoinDuringRun: true, durablePause: true, emptyRoomReopened: true }),
    );
    return counts;
  } finally {
    for (const peer of all) peer.socket.close();
  }
}
