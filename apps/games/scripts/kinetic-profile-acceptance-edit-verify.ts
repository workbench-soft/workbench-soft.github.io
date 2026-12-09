import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { EDIT_COMMAND, EDIT_PROTOCOL, type EditEnvelope } from '../src/shared/machine-edit-envelope.ts';
import type { Command } from '../src/shared/machine-commands.ts';
import type { Part } from '../src/shared/machine.ts';
import {
  connectRestartPeers,
  type Peer,
  type RestartMember,
  type Snapshot,
} from './kinetic-profile-acceptance-active-peers.ts';
import { waitForCreditPeer } from './kinetic-profile-acceptance-credit-peer.ts';
export type SavedEdit = {
  members: RestartMember[];
  before: Snapshot;
  baseline: EditEnvelope;
  pending: EditEnvelope;
  part: Part;
  mode: 'before' | 'after';
};

export function edit(expectedRev: number, command: Command): EditEnvelope {
  return { t: EDIT_COMMAND, v: EDIT_PROTOCOL, commandId: crypto.randomUUID(), expectedRev, edit: command };
}

export async function sendEdit(peer: Peer, command: EditEnvelope) {
  const previous = peer.read().editResult;
  peer.send(command);
  const deadline = Date.now() + 10000;
  do {
    const { editResult, failure } = peer.read();
    assert.ok(!failure, 'Socket failed while awaiting edit receipt');
    if (editResult !== previous && editResult?.commandId === command.commandId) return editResult;
    await delay(50);
  } while (Date.now() < deadline);
  throw Error('Missing edit receipt');
}

async function statesAt(peers: Peer[], rev: number) {
  const wait = (peer: Peer) => waitForCreditPeer(peer, (s) => s.rev === rev, 'all peers at exact revision');
  return Promise.all(peers.map(wait));
}

function assertHistory(states: Snapshot[], saved: SavedEdit, committed: boolean, undone = false) {
  const [owner, editor, other, viewer] = states;
  assert.equal(owner.history?.undo?.id, saved.baseline.commandId);
  assert.equal(owner.history?.undoCount, 1);
  assert.equal(editor.history?.undoCount, committed && !undone ? 1 : 0);
  assert.equal(editor.history?.redoCount, undone ? 1 : 0);
  if (committed) assert.equal((undone ? editor.history?.redo : editor.history?.undo)?.id, saved.pending.commandId);
  for (const state of [other, viewer]) assert.equal(state.history?.undoCount, 0);
}

export async function verifyEditRecovery(saved: SavedEdit) {
  const peers = await connectRestartPeers(saved.members);
  const [owner, editor, , viewer] = peers;
  try {
    const { before, part, pending, mode } = saved;
    const rev = before.rev + 1;
    const design = { ...before.design, parts: [...before.design.parts, part] };
    const committed = mode === 'after';
    const initial = await statesAt(peers, committed ? rev : before.rev);
    for (const state of initial) assert.deepEqual(state.design, committed ? design : before.design);
    assertHistory(initial, saved, committed);

    const ack = { t: 'edit-ack', commandId: pending.commandId, rev };
    assert.deepEqual(await sendEdit(editor, pending), ack);
    const applied = await statesAt(peers, rev);
    for (const state of applied) assert.deepEqual(state.design, design);
    assertHistory(applied, saved, true);

    assert.deepEqual(await sendEdit(editor, pending), ack, 'Exact replay must return original receipt');
    const changed = { ...pending, edit: { t: 'delete', id: part.id } };
    const reject = { t: 'edit-reject', commandId: pending.commandId, rev };
    assert.deepEqual(await sendEdit(editor, changed), { ...reject, reason: 'id-reused' });
    assert.deepEqual(await sendEdit(owner, pending), { ...reject, reason: 'conflict' });

    viewer.send(edit(rev, { t: 'delete', id: part.id }));
    const deadline = Date.now() + 10000;
    while (viewer.read().notice !== 'View-only member cannot edit.' && Date.now() < deadline) await delay(50);
    assert.equal(viewer.read().notice, 'View-only member cannot edit.');
    for (const state of await statesAt(peers, rev)) assert.deepEqual(state.design, design);

    const undo = edit(rev, { t: 'history-undo', id: pending.commandId });
    assert.deepEqual(await sendEdit(editor, undo), { t: 'edit-ack', commandId: undo.commandId, rev: rev + 1 });
    const undone = await statesAt(peers, rev + 1);
    for (const state of undone) assert.deepEqual(state.design, before.design);
    assertHistory(undone, saved, true, true);

    const redo = edit(rev + 1, { t: 'history-redo', id: pending.commandId });
    assert.deepEqual(await sendEdit(editor, redo), { t: 'edit-ack', commandId: redo.commandId, rev: rev + 2 });
    const redone = await statesAt(peers, rev + 2);
    for (const state of redone) assert.deepEqual(state.design, design);
    assertHistory(redone, saved, true);
    const evidence = { mode, peers: 4, replay: true, history: true, viewerDenied: true };
    console.info('KINETIC_EDIT_CRASH_ACCEPTANCE', JSON.stringify(evidence));
  } finally {
    for (const peer of peers) peer.close();
  }
}
