import assert from 'node:assert/strict';
import { crashWorker } from './kinetic-crash-worker.ts';
import { openPeer, until, type SmokePeer } from './kinetic-release-peer.ts';

// PRG05: kill the Worker process right after a saved edit and in the middle of a
// run, with 2, 4 and 12 people. Local storage only; never a production room.
type State = {
  rev: number;
  phase: string;
  runId?: string;
  runControl?: { tick: number };
  design: { parts: { id: string }[] };
};
const MAX_ROLLBACK_TICKS = 300; // 5 seconds at 60 ticks a second
const worker = crashWorker(Number(process.env.KINETIC_CRASH_PORT ?? 8797));
const state = (peer: SmokePeer) => peer.state as unknown as State;

const rooms = [2, 4, 12].map((people) => ({ people, id: crypto.randomUUID().replaceAll('-', '').slice(0, 24) }));

async function join(room: (typeof rooms)[number]) {
  const endpoint = new URL('/games/ws/machine/' + room.id, worker.origin.replace('http', 'ws'));
  endpoint.searchParams.set('frameAck', '1');
  const peers = Array.from({ length: room.people }, () => openPeer(endpoint));
  await until(peers, () => peers.every((p) => p.state && p.count === room.people), room.people + ' people join');
  return peers;
}
const all = (peers: SmokePeer[], label: string, check: (s: State) => boolean) =>
  until(peers, () => peers.every((peer) => check(state(peer))), label);

async function editBeforeCrash(room: (typeof rooms)[number]) {
  const peers = await join(room);
  peers[0].send('level', { level: -1 });
  await all(peers, 'sandbox', (s) => (s as State & { level: number }).level === -1);
  for (const [id, x] of [
    ['crash-a', 300],
    ['crash-b', 420],
  ] as const) {
    peers[id === 'crash-a' ? 0 : 1].send('put', { part: { id, kind: 'ball', x, y: 120, a: 0 } });
    await all(peers, 'edit ' + id, (s) => s.design.parts.some((part) => part.id === id));
  }
  return structuredClone(state(peers[0]));
}

async function runBeforeCrash(room: (typeof rooms)[number], saved: State) {
  const peers = await join(room);
  for (const peer of peers) {
    assert.equal(state(peer).rev, saved.rev, 'Every person returns to the saved revision');
    assert.deepEqual(state(peer).design, saved.design, 'A saved edit survives the crash');
  }
  peers[0].send('play');
  await all(peers, 'run starts', (s) => s.phase === 'running');
  const started = performance.now();
  await until(peers, () => performance.now() - started > 6_000, 'six seconds of running');
  return { runId: state(peers[0]).runId, ticks: Math.floor(((performance.now() - started) * 60) / 1000) };
}

async function afterCrash(room: (typeof rooms)[number], saved: State, run: { runId?: string; ticks: number }) {
  const peers = await join(room);
  for (const peer of peers) {
    const back = state(peer);
    assert.equal(back.phase, 'paused', 'An interrupted run comes back paused');
    assert.equal(back.runId, run.runId, 'It is the same run');
    assert.deepEqual(back.design, saved.design);
  }
  const tick = state(peers[0]).runControl?.tick ?? 0;
  assert.ok(tick > 0, 'The checkpoint kept the run time');
  assert.ok(run.ticks - tick <= MAX_ROLLBACK_TICKS, `Lost ${run.ticks - tick} ticks`);
  const frames = peers.map((peer) => peer.frames);
  peers[1].send('play');
  await until(peers, () => peers.every((peer, i) => peer.frames >= frames[i] + 4), 'the run continues for everyone');
  assert.equal(state(peers[0]).runId, run.runId);
  for (const peer of peers) peer.socket.close(1000);
  return { people: room.people, rollbackMs: Math.max(0, Math.round(((run.ticks - tick) * 1000) / 60)) };
}

try {
  await worker.start();
  const saved = await Promise.all(rooms.map(editBeforeCrash));
  await worker.kill();
  const restartMs = [await worker.start()];
  const runs = await Promise.all(rooms.map((room, i) => runBeforeCrash(room, saved[i])));
  await worker.kill();
  restartMs.push(await worker.start());
  const recovered = await Promise.all(rooms.map((room, i) => afterCrash(room, saved[i], runs[i])));
  console.info('KINETIC_CRASH_RESTART', JSON.stringify({ restartMs, recovered }));
} finally {
  await worker.dispose();
}
