import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { paint } from './kinetic-panel-smoke-support.ts';
import { historyNudge } from './kinetic-history-fixture.ts';
import { historyPeers, historyState, historyView, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyReady, historyReverse, historyShot, historyUi, movedDesign } from './kinetic-history-support.ts';

export async function historyPeerSmoke(a: Page, b: Page, watches: HistoryWatch[], ids: string[]) {
  const [wa, wb] = watches;
  console.log('History peers: each author reverses only their edit while unrelated peer edits survive');
  const original = historyState(wa).design;
  const aMove = await historyNudge(a, watches, ids[0], 'right');
  const bMove = await historyNudge(b, [wb, wa], ids[2], 'down');
  assert.equal(historyView(wa).undo?.id, aMove.command.commandId);
  assert.equal(historyView(wb).undo?.id, bMove.command.commandId);
  await historyReverse(a, watches, 'undo', movedDesign(original, [ids[2]], 0, 10));
  await historyReverse(b, [wb, wa], 'undo', original);
  await historyReverse(a, watches, 'redo', aMove.after.design);
  await historyReverse(b, [wb, wa], 'redo', bMove.after.design);
  const beforeReload = watches.map(historyView);
  const revision = historyState(wa).rev;
  await Promise.all([a.reload(), b.reload()]);
  await historyReady(a, wa);
  await historyReady(b, wb);
  await historyPeers(watches);
  assert.equal(historyState(wa).rev, revision, 'Browser reload does not mutate the shared design');
  assert.deepEqual(watches.map(historyView), beforeReload, 'Independent author histories survive reload');
  await historyUi(a, wa);
  await historyUi(b, wb);
  await historyShot(a, 'author-isolation');

  console.log('History peers: overlapping foreign changes permanently block stale history, including ABA');
  const authored = await historyNudge(a, watches, ids[0], 'down');
  const foreign = await historyNudge(b, [wb, wa], ids[0], 'right');
  assert.equal(historyView(wa).undo?.id, authored.command.commandId);
  assert.equal(historyView(wa).undo?.canApply, false);
  assert.equal(historyView(wa).undo?.reason, 'changed');
  await historyUi(a, wa);
  assert.match((await a.locator('#history-undo-reason').textContent()) ?? '', /parts or connections changed/);
  const counts = watches.map((watch) => watch.commands.length);
  await a.locator('#board').press('ControlOrMeta+z');
  await paint(a);
  assert.deepEqual(
    watches.map((watch) => watch.commands.length),
    counts,
    'Blocked undo emits no command',
  );
  assert.deepEqual(historyState(wa).design, foreign.after.design, 'The foreign edit is not overwritten');
  await historyNudge(b, [wb, wa], ids[0], 'left');
  assert.deepEqual(historyState(wa).design, authored.after.design, 'The peer restores the same visible pose');
  assert.equal(historyView(wa).undo?.canApply, false, 'Restoring equal values cannot resurrect stale history');
  await historyUi(a, wa);
  await a.locator('#history-undo-reason').scrollIntoViewIfNeeded();
  await historyShot(a, 'peer-conflict');
  const fresh = await historyNudge(a, watches, ids[2], 'left');
  assert.equal(historyView(wa).undo?.canApply, true, 'A new own edit remains reversible after a conflict');
  await historyReverse(a, watches, 'undo', fresh.before.design);
  await historyReverse(a, watches, 'redo', fresh.after.design);
}
