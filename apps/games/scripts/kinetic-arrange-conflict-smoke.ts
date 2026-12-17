import { joinFreeWorkshop } from './kinetic-free-workshop-fixture.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { selectGroup } from './kinetic-group-support.ts';
import { until } from './kinetic-smoke-helpers.ts';
import { paint } from './kinetic-panel-smoke-support.ts';
import { historyNudge } from './kinetic-history-fixture.ts';
import { emptyHistoryWatch, historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyReverse } from './kinetic-history-support.ts';
import { arrangeFaultRoute } from './kinetic-arrange-fault-route.ts';
import { arrangeCommit, arrangeReady, arrangeShot, openArrange } from './kinetic-arrange-support.ts';

export async function arrangeConflictSmoke(a: Page, b: Page, peers: HistoryWatch[], ids: string[]) {
  const context = await a
    .context()
    .browser()!
    .newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage(),
    watch = emptyHistoryWatch();
  const faults = await arrangeFaultRoute(page, watch),
    selected = ids.slice(0, 6);
  try {
    await joinFreeWorkshop(a, page);
    await arrangeReady(page, watch);
    await selectGroup(page, selected);
    await openArrange(page);
    faults.hold = true;
    await page.locator('#align-left').click();
    await until(() => !!faults.held, 'An arrangement is held before delivery');
    const held = faults.held!;
    const foreign = await historyNudge(b, [peers[1], peers[0], watch], ids.at(-1)!, 'right');
    held.release();
    await page.locator('#save-status[data-status="conflict"]').waitFor({ state: 'attached' });
    assert.deepEqual(watch.rejected, [
      { t: 'edit-reject', commandId: held.command.commandId, reason: 'conflict', rev: foreign.after.rev },
    ]);
    assert.deepEqual(historyState(watch).design, foreign.after.design);
    await paint(page);
    assert.equal(watch.commands.length, 1, 'No arrangement is silently rebased onto the peer revision');
    await openArrange(page);
    const retry = await arrangeCommit(
      page,
      [watch, ...peers],
      selected,
      { t: 'align', axis: 'x', anchor: 'start' },
      () => page.locator('#align-left').click(),
    );
    assert.notEqual(retry.command.commandId, held.command.commandId);
    assert.equal(retry.command.expectedRev, foreign.after.rev);
    await arrangeShot(page, 'revision-conflict-reviewed');
    await historyReverse(page, [watch, ...peers], 'undo', foreign.after.design);
  } finally {
    await context.close();
  }
}
