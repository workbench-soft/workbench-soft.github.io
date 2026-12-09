import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { RUN_COMMAND, RUN_PROTOCOL, type RunAck, type RunCommand } from '../src/shared/machine-run-control-command.ts';
import type { RunControlView, RunOperation } from '../src/shared/machine-run-control-command.ts';
import { witness } from './kinetic-profile-acceptance-step-witness.ts';
import { connectRestartPeers, assertSameCheckpoint } from './kinetic-profile-acceptance-active-peers.ts';
import type { Peer, RestartMember, Snapshot } from './kinetic-profile-acceptance-active-peers.ts';
import { waitForCreditPeer } from './kinetic-profile-acceptance-credit-peer.ts';

export type SavedStep = {
  members: RestartMember[];
  state: Snapshot;
  before: RunControlView;
  pending: RunCommand;
  first: RunCommand;
  ack: RunAck;
  mode: 'before' | 'after';
};
export function command(rev: number, control: RunControlView, op: RunOperation): RunCommand {
  return {
    t: RUN_COMMAND,
    v: RUN_PROTOCOL,
    commandId: crypto.randomUUID(),
    expectedRev: rev,
    expectedControlRev: control.controlRev,
    runId: control.runId ?? null,
    op,
  };
}
async function wait<T>(read: () => T | undefined, label: string): Promise<T> {
  const deadline = Date.now() + 10000;
  do {
    const value = read();
    if (value !== undefined) return value;
    await delay(50);
  } while (Date.now() < deadline);
  throw Error('Missing ' + label);
}
export async function sendRun(peer: Peer, msg: RunCommand) {
  const previous = peer.read().runResult;
  peer.send(msg);
  return wait(() => {
    const { runResult, failure } = peer.read();
    assert.ok(!failure);
    return runResult !== previous && runResult?.commandId === msg.commandId ? runResult : undefined;
  }, 'run receipt');
}
export async function waitForRun(peer: Peer, revision: number, tick: number) {
  return wait(() => {
    const { control, failure } = peer.read();
    assert.ok(!failure);
    return control?.controlRev === revision && control.tick === tick ? control : undefined;
  }, 'exact run revision and tick');
}
export async function recoverStep(saved: SavedStep, log: string) {
  const peers = await connectRestartPeers(saved.members);
  const [owner, editor] = peers;
  try {
    const { state, before, pending, mode } = saved;
    const committed = Number(mode === 'after');
    const tick = before.tick + committed;
    const states = await Promise.all(peers.map((p) => waitForCreditPeer(p, () => true, 'restored state')));
    const restored = states[0];
    for (const peer of states) assertSameCheckpoint(peer, restored);
    assert.equal(restored.rev, state.rev);
    assert.deepEqual(restored.design, state.design);
    assert.deepEqual(restored.runControl, { ...before, controlRev: before.controlRev + committed, tick });
    const actual = await witness(log, tick);
    assert.deepEqual(restored.live, actual.live);
    assert.deepEqual(restored.progress, actual.progress);
    assert.deepEqual(restored.signals, actual.signals);
    const next = { rev: state.rev, controlRev: before.controlRev + 1 };
    const ack = { t: 'run-ack', commandId: pending.commandId, ...next, runId: before.runId, tick: 2 };
    assert.deepEqual(await sendRun(editor, pending), ack);
    assert.deepEqual(await sendRun(editor, pending), ack);
    assert.deepEqual(await sendRun(owner, saved.first), saved.ack);
    const reject = { t: 'run-reject', commandId: pending.commandId, ...next };
    const changed: RunCommand = { ...pending, op: { t: 'speed', speed: 2 } };
    assert.deepEqual(await sendRun(editor, changed), { ...reject, reason: 'id-reused' });
    assert.deepEqual(await sendRun(owner, pending), { ...reject, reason: 'conflict' });
    const final = await Promise.all(peers.map((p) => waitForRun(p, ack.controlRev, 2)));
    for (const control of final) assert.deepEqual(control, { ...before, controlRev: ack.controlRev, tick: 2 });
    console.info('KINETIC_STEP_CRASH_ACCEPTANCE', JSON.stringify({ mode, peers: 4, tick: 2, replay: true }));
  } finally {
    for (const peer of peers) peer.close();
  }
}
