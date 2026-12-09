import assert from 'node:assert/strict';
import { readFile, rename, writeFile } from 'node:fs/promises';
import { verifyCheckpointWitness } from './kinetic-profile-acceptance-active-witness.ts';
import { waitForCreditPeer } from './kinetic-profile-acceptance-credit-peer.ts';
import {
  assertSameCheckpoint,
  connectRestartPeers,
  createRestartMembers,
  measureFrameWindow,
  waitForCrash,
  waitForFrame,
  type Position,
  type RestartMember,
  type Snapshot,
} from './kinetic-profile-acceptance-active-peers.ts';

type Saved = { members: RestartMember[]; snapshot: Snapshot; frame: Position };

async function prepare(file: string, count: number) {
  const members = await createRestartMembers(count);
  const peers = await connectRestartPeers(members);
  const owner = peers[0];
  try {
    const initial = await waitForCreditPeer(owner, (_, n) => n === count, 'all members admitted');
    owner.send({ t: 'level', level: -1 });
    await Promise.all(
      peers.map((peer) =>
        waitForCreditPeer(peer, (state) => state.level === -1 && state.rev > initial.rev, 'sandbox saved'),
      ),
    );
    const started = performance.now();
    owner.send({ t: 'play' });
    const snapshot = await waitForCreditPeer(owner, (state) => state.running, 'live run started');
    const runId = snapshot.runControl.runId;
    assert.ok(runId);
    const samples = await Promise.all(peers.map((peer) => waitForFrame(peer, runId, (f) => f.elapsedMs >= 5200)));
    const frame = samples.reduce((a, b) => (a.tick >= b.tick ? a : b));
    assert.ok(peers.every((peer) => peer.read().count === count && !peer.read().failure));
    console.info('KINETIC_ACTIVE_CRASH_FRAME_COST', JSON.stringify({ count, ...measureFrameWindow(peers, started) }));
    await writeFile(file + '.tmp', JSON.stringify({ members, snapshot, frame }), { mode: 0o600, flag: 'wx' });
    await rename(file + '.tmp', file);
    await waitForCrash(peers);
  } finally {
    for (const peer of peers) peer.close();
  }
}

async function recover(saved: Saved, witnessFile: string) {
  const count = saved.members.length;
  const started = performance.now();
  const peers = await connectRestartPeers(saved.members);
  const reconnectMs = performance.now() - started;
  try {
    const states = await Promise.all(
      peers.map((peer) => waitForCreditPeer(peer, (_, n) => n === count, 'all members restored after crash')),
    );
    const state = states[0];
    for (const other of states) assertSameCheckpoint(other, state);
    const run = state.runControl;
    assert.equal(state.rev, saved.snapshot.rev);
    assert.deepEqual(state.design, saved.snapshot.design);
    assert.equal(state.level, saved.snapshot.level);
    assert.equal(state.roomCompleted, saved.snapshot.roomCompleted);
    assert.equal(run.phase, 'paused');
    assert.match(state.recoveryNotice ?? '', /restored from the last saved checkpoint/);
    assert.equal(run.runId, saved.frame.runId);
    assert.equal(run.controlRev, saved.frame.controlRev);
    assert.ok(run.runId && (run.tick >= 240 || run.elapsedMs >= 4000), 'Periodic checkpoint required');
    const rollbackMs = Math.max(0, saved.frame.elapsedMs - run.elapsedMs);
    const rollbackTicks = Math.max(0, saved.frame.tick - run.tick);
    assert.ok(rollbackMs <= 5000 && rollbackTicks <= 300, 'Observed checkpoint rollback exceeds target');
    console.info(
      'KINETIC_ACTIVE_CRASH_CHECKPOINT',
      JSON.stringify({ count, tick: run.tick, rollbackMs, rollbackTicks }),
    );
    const cost = await verifyCheckpointWitness(state, witnessFile);
    console.info('KINETIC_ACTIVE_CRASH_CHECKPOINT_COST', JSON.stringify({ count, reconnectMs, ...cost }));
    const runId = run.runId;
    // An editor, not just the owner, must be able to resume the restored world.
    peers[1].send({ t: 'play' });
    const advanced = (frame: Position) => frame.tick > run.tick && frame.elapsedMs > run.elapsedMs;
    await Promise.all(peers.map((peer) => waitForFrame(peer, runId, advanced)));
    const evidence = { count, tick: run.tick, rollbackMs, rollbackTicks, resumed: true, stableMembers: count };
    console.info('KINETIC_ACTIVE_CRASH_ACCEPTANCE', JSON.stringify(evidence));
  } finally {
    for (const peer of peers) peer.close();
  }
}

const [phase, file, argument] = process.argv.slice(2);
assert.ok(
  file && argument && (phase === 'prepare' || phase === 'recover'),
  'Expected active restart phase and fixture',
);
if (phase === 'prepare') await prepare(file, Number(argument));
else await recover(JSON.parse(await readFile(file, 'utf8')) as Saved, argument);
