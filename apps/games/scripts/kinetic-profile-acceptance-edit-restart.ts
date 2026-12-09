import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { connectRestartPeers, createRestartMembers, waitForCrash } from './kinetic-profile-acceptance-active-peers.ts';
import { waitForCreditPeer } from './kinetic-profile-acceptance-credit-peer.ts';
import { edit, verifyEditRecovery, sendEdit, type SavedEdit } from './kinetic-profile-acceptance-edit-verify.ts';

async function prepare(file: string, mode: 'before' | 'after') {
  const members = await createRestartMembers(4);
  const peers = await connectRestartPeers(members);
  const [owner, editor] = peers;
  try {
    const initial = await waitForCreditPeer(owner, () => true, 'initial private room');
    owner.send({ t: 'level', level: -1 });
    await Promise.all(
      peers.map((peer) => waitForCreditPeer(peer, (s) => s.level === -1 && s.rev > initial.rev, 'sandbox ready')),
    );
    const sandbox = await waitForCreditPeer(owner, (s) => s.level === -1, 'owner sandbox');
    const baseline = edit(sandbox.rev, { t: 'put', part: { id: 'crash-baseline', kind: 'ball', x: 50, y: 50, a: 0 } });
    const ack = await sendEdit(owner, baseline);
    assert.deepEqual(ack, { t: 'edit-ack', commandId: baseline.commandId, rev: sandbox.rev + 1 });
    const states = await Promise.all(
      peers.map((peer) => waitForCreditPeer(peer, (s) => s.rev === ack.rev, 'baseline durably acknowledged')),
    );
    const part = { id: 'crash-edit-' + mode, kind: 'ball' as const, x: 90, y: 90, a: 0 };
    const pending = edit(ack.rev, { t: 'put', part });
    const saved: SavedEdit = { members, before: states[0], baseline, pending, part, mode };
    await writeFile(file, JSON.stringify(saved), { flag: 'wx', mode: 0o600 });
    editor.send(pending);
    await waitForCrash(peers);
    for (const peer of peers) {
      assert.notEqual(peer.read().editResult?.commandId, pending.commandId, 'No pending acknowledgement before kill');
      assert.equal(peer.read().snapshot?.rev, ack.rev, 'No pending revision broadcast before kill');
    }
  } finally {
    for (const peer of peers) peer.close();
  }
}

const [phase, file, mode] = process.argv.slice(2);
assert.ok(file && (phase === 'prepare' || phase === 'recover'));
if (phase === 'prepare') {
  assert.ok(mode === 'before' || mode === 'after');
  await prepare(file, mode);
} else {
  await verifyEditRecovery(JSON.parse(await readFile(file, 'utf8')) as SavedEdit);
}
