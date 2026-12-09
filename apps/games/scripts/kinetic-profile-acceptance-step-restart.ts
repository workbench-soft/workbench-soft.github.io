import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { connectRestartPeers, createRestartMembers, waitForCrash } from './kinetic-profile-acceptance-active-peers.ts';
import { waitForCreditPeer } from './kinetic-profile-acceptance-credit-peer.ts';
import { command, sendRun, waitForRun, recoverStep, type SavedStep } from './kinetic-profile-acceptance-step-verify.ts';

async function prepare(file: string, mode: 'before' | 'after') {
  const members = await createRestartMembers(4);
  const peers = await connectRestartPeers(members);
  const [owner, editor] = peers;
  try {
    const initial = await waitForCreditPeer(owner, () => true, 'initial room');
    owner.send({ t: 'level', level: -1 });
    const states = await Promise.all(
      peers.map((peer) => waitForCreditPeer(peer, (s) => s.level === -1 && s.rev > initial.rev, 'sandbox ready')),
    );
    const state = states[0];
    const first = command(state.rev, state.runControl, { t: 'step', expectedTick: 0 });
    const ack = await sendRun(owner, first);
    assert.equal(ack.t, 'run-ack');
    assert.equal(ack.tick, 1);
    assert.ok(ack.runId);
    const controls = await Promise.all(peers.map((peer) => waitForRun(peer, ack.controlRev, 1)));
    const before = controls[0];
    for (const control of controls) assert.deepEqual(control, before);
    const id = '00000000-0000-4000-8000-00000000000' + (mode === 'before' ? '1' : '2');
    const pending = { ...command(state.rev, before, { t: 'step', expectedTick: 1 }), commandId: id };
    const saved: SavedStep = { members, state, before, pending, first, ack, mode };
    await writeFile(file, JSON.stringify(saved), { flag: 'wx', mode: 0o600 });
    editor.send(pending);
    await waitForCrash(peers);
    for (const peer of peers) {
      assert.notEqual(peer.read().runResult?.commandId, id, 'Pending step must not be acknowledged');
      assert.deepEqual(peer.read().control, before, 'Pending step must not be published');
    }
  } finally {
    for (const peer of peers) peer.close();
  }
}

const [phase, file, argument] = process.argv.slice(2);
assert.ok(file && argument && (phase === 'prepare' || phase === 'recover'));
if (phase === 'prepare') {
  assert.ok(argument === 'before' || argument === 'after');
  await prepare(file, argument);
} else {
  await recoverStep(JSON.parse(await readFile(file, 'utf8')) as SavedStep, argument);
}
