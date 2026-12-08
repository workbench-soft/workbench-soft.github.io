import assert from 'node:assert/strict';
import { readFile, rename, writeFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { replayRun } from '../src/shared/machine-replay.ts';
import type { Body } from '../src/shared/machine.ts';
import { openCreditPeer, waitForCreditPeer } from './kinetic-profile-acceptance-credit-peer.ts';
import { createWorkshop, type Workshop } from './kinetic-profile-acceptance-http.ts';

type Peer = ReturnType<typeof openCreditPeer>;
type Snapshot = Awaited<ReturnType<typeof waitForCreditPeer>>;
type Position = NonNullable<ReturnType<Peer['read']>['position']>;
type Saved = { room: Workshop; snapshot: Snapshot; frame: Position };

async function waitForFrame(peer: Peer, runId: string, ready: (frame: Position) => boolean) {
  const deadline = Date.now() + 20000;
  do {
    const { failure, position } = peer.read();
    assert.ok(!failure, 'Active restart socket failed before checkpoint');
    if (position?.runId === runId && ready(position)) return position;
    await delay(50);
  } while (Date.now() < deadline);
  throw Error('Active restart frame deadline exceeded');
}

async function prepare(file: string) {
  const room = await createWorkshop();
  const peer = openCreditPeer(room);
  try {
    const initial = await waitForCreditPeer(peer, (_, count) => count === 1, 'owner admitted');
    peer.send({ t: 'level', level: -1 });
    await waitForCreditPeer(peer, (state) => state.level === -1 && state.rev > initial.rev, 'sandbox saved');
    peer.send({ t: 'play' });
    const snapshot = await waitForCreditPeer(peer, (state) => state.running, 'live run started');
    assert.ok(snapshot.runControl.runId);
    const frame = await waitForFrame(peer, snapshot.runControl.runId, (value) => value.elapsedMs >= 5200);
    await writeFile(file + '.tmp', JSON.stringify({ room, snapshot, frame }), { mode: 0o600, flag: 'wx' });
    await rename(file + '.tmp', file);
    // Keep the player connected until the parent kills the Worker, not a graceful last-peer pause.
    const deadline = Date.now() + 20000;
    do {
      if (peer.read().failure) return;
      await delay(50);
    } while (Date.now() < deadline);
    throw Error('Expected active socket to be interrupted by Worker crash');
  } finally {
    peer.close();
  }
}

function compareBodies(actual: Body[], expected: Body[]) {
  assert.equal(actual.length, expected.length);
  for (const [i, body] of actual.entries()) {
    const other = expected[i];
    assert.equal(body.id, other.id);
    assert.equal(body.kind, other.kind);
    for (const key of ['x', 'y', 'a', 'vx', 'vy', 'spin'] as const) {
      const delta = Math.abs(body[key] - other[key]);
      assert.ok(
        delta <= 1e-6,
        `Recovered physics differs: ${body.id}/${key} actual=${body[key]} expected=${other[key]} delta=${delta}`,
      );
    }
  }
}

async function recover(saved: Saved) {
  const peer = openCreditPeer(saved.room);
  try {
    const state = await waitForCreditPeer(peer, (_, count) => count === 1, 'owner rejoined after crash');
    const run = state.runControl;
    assert.equal(state.rev, saved.snapshot.rev);
    assert.deepEqual(state.design, saved.snapshot.design);
    assert.equal(state.won, false);
    assert.equal(state.running, false);
    assert.equal(run.phase, 'paused');
    assert.match(state.recoveryNotice ?? '', /restored from the last saved checkpoint/);
    assert.equal(run.runId, saved.frame.runId);
    assert.equal(run.controlRev, saved.frame.controlRev);
    assert.ok(run.runId && (run.tick >= 240 || run.elapsedMs >= 4000), 'Periodic checkpoint required');
    const rollbackMs = Math.max(0, saved.frame.elapsedMs - run.elapsedMs);
    const rollbackTicks = Math.max(0, saved.frame.tick - run.tick);
    assert.ok(rollbackMs <= 5000 && rollbackTicks <= 300, 'Observed checkpoint rollback exceeds target');
    console.info('KINETIC_ACTIVE_CRASH_CHECKPOINT', JSON.stringify({ tick: run.tick, rollbackMs, rollbackTicks }));
    compareBodies(state.live, replayRun(state.design, state.level, run.tick));
    peer.send({ t: 'play' });
    await waitForFrame(peer, run.runId, (frame) => frame.tick > run.tick && frame.elapsedMs > run.elapsedMs);
    const evidence = { tick: run.tick, rollbackMs, rollbackTicks, resumed: true };
    console.info('KINETIC_ACTIVE_CRASH_ACCEPTANCE', JSON.stringify(evidence));
  } finally {
    peer.close();
  }
}

const [phase, file] = process.argv.slice(2);
assert.ok(file && (phase === 'prepare' || phase === 'recover'), 'Expected active restart phase and fixture file');
if (phase === 'prepare') await prepare(file);
else await recover(JSON.parse(await readFile(file, 'utf8')) as Saved);
