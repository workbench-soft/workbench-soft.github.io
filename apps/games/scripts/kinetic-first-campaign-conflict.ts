import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Part } from '../src/shared/machine.ts';
import { firstCampaignMovePoints, touchDrag } from './kinetic-first-campaign-gesture.ts';
import { joinFreeWorkshop } from './kinetic-free-workshop-fixture.ts';
import { historyNudge } from './kinetic-history-fixture.ts';
import {
  historyPeers,
  historyState,
  historyView,
  watchHistory,
  type HistoryWatch,
} from './kinetic-history-observer.ts';
import { historyCommit, historyReady } from './kinetic-history-support.ts';
import type { CampaignMoveFaults } from './kinetic-first-campaign-move-route.ts';
import { until } from './kinetic-smoke-helpers.ts';

export async function firstCampaignConflict(page: Page, watch: HistoryWatch, faults: CampaignMoveFaults, part: Part) {
  const browser = page.context().browser();
  assert.ok(browser);
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  try {
    const peer = await context.newPage();
    const peerWatch = watchHistory(peer);
    const errors: string[] = [];
    peer.on('pageerror', (error) => errors.push(error.message));
    await joinFreeWorkshop(page, peer);
    await historyReady(peer, peerWatch);
    await historyPeers([watch, peerWatch]);
    assert.notEqual(historyView(peerWatch).actorId, historyView(watch).actorId);
    const before = historyState(watch);
    const own = historyView(watch);
    const count = watch.commands.length;
    const { from, to } = await firstCampaignMovePoints(page, part);
    faults.hold = true;
    await touchDrag(page, from, to);
    await until(() => !!faults.held, 'The original touch edit is held before server delivery');
    await page.locator('#save-status[data-status="saving"]').waitFor({ state: 'attached' });
    const held = faults.held;
    assert.ok(held?.command.commandId);
    assert.equal(watch.commands.length, count + 1);
    assert.equal(held.command.expectedRev, before.rev);
    assert.equal(held.command.edit?.t, 'edit');
    assert.equal(held.command.edit?.part?.id, part.id);
    assert.deepEqual(historyState(watch).design, before.design);

    const foreign = await historyNudge(peer, [peerWatch, watch], part.id, 'right');
    held.release();
    await page.locator('#save-status[data-status="conflict"]').waitFor({ state: 'attached' });
    const rejected = watch.rejected.find((entry) => entry.commandId === held.command.commandId);
    assert.equal(rejected?.reason, 'conflict', 'The real Worker rejects the stale move');
    assert.equal(rejected?.rev, foreign.after.rev);
    assert.equal(historyState(watch).rev, foreign.after.rev, 'Rejected movement creates no revision');
    assert.deepEqual(historyState(watch).design, foreign.after.design);
    const retained = historyView(watch);
    assert.equal(retained.undoCount, own.undoCount);
    assert.equal(retained.redoCount, own.redoCount);
    assert.equal(retained.undo?.id, own.undo?.id, 'Rejected movement creates no phantom Undo');

    const current = foreign.after.design.parts.find((item) => item.id === part.id);
    assert.ok(current);
    const retry = await firstCampaignMovePoints(page, current);
    const moved = await historyCommit(
      page,
      [watch, peerWatch],
      () => touchDrag(page, retry.from, retry.to),
      undefined,
      'edit',
    );
    assert.notEqual(
      moved.command.commandId,
      held.command.commandId,
      'Fresh touch is a new command, not a silent replay',
    );
    assert.equal(moved.command.expectedRev, foreign.after.rev);
    const saved = moved.after.design.parts.find((item) => item.id === part.id);
    assert.ok(saved && Math.hypot(saved.x - current.x, saved.y - current.y) > 10);
    assert.equal(moved.after.level, before.level);
    assert.equal(historyView(watch).undoCount, own.undoCount + 1);
    assert.deepEqual(errors, []);
    console.log('KUX08 first campaign real stale move rejection, authoritative pose and fresh touch retry');
  } finally {
    await context.close();
  }
}
