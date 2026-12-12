import { joinFreeWorkshop } from './kinetic-free-workshop-fixture.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { until } from './kinetic-smoke-helpers.ts';
import { openPanel, paint } from './kinetic-panel-smoke-support.ts';
import { historyNudge } from './kinetic-history-fixture.ts';
import { historyFaultRoute } from './kinetic-history-fault-route.ts';
import { emptyHistoryWatch, historyState, historyView, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyReady, historyReverse, historyShot, movedDesign } from './kinetic-history-support.ts';

export async function historyConflictSmoke(a: Page, b: Page, peers: HistoryWatch[], ids: string[]) {
  const context = await a
    .context()
    .browser()!
    .newContext({ viewport: { width: 1280, height: 800 } });
  const guest = await context.newPage();
  const watch = emptyHistoryWatch();
  const faults = await historyFaultRoute(guest, watch);
  const errors: string[] = [];
  guest.on('pageerror', (error) => errors.push(error.message));
  try {
    await joinFreeWorkshop(a, guest);
    await historyReady(guest, watch);
    const own = await historyNudge(guest, [watch, ...peers], ids[2], 'right');
    const head = historyView(watch).undo;
    assert.ok(head?.canApply);
    faults.holdUndo = true;
    await openPanel(guest, 'inspector');
    await guest.locator('#inspector-history-undo').click();
    await guest.locator('#save-status[data-status="saving"]').waitFor({ state: 'attached' });
    await until(() => !!faults.held, 'The original Undo is held before server delivery');
    const held = faults.held;
    assert.ok(held?.command.commandId);
    assert.equal(held.command.expectedRev, own.after.rev);
    assert.equal(await guest.locator('#inspector-history-undo').isDisabled(), true);
    assert.match((await guest.locator('#history-undo-reason').textContent()) ?? '', /Wait for the pending edit/);
    const pendingCount = watch.commands.length;
    await guest.locator('#board').press('ControlOrMeta+z');
    await paint(guest);
    assert.equal(watch.commands.length, pendingCount, 'A pending history operation cannot enqueue another Undo');
    const foreign = await historyNudge(b, [peers[1], peers[0], watch], ids[0], 'right');
    held.release();
    await guest.locator('#save-status[data-status="conflict"]').waitFor({ state: 'attached' });
    assert.deepEqual(watch.rejected, [
      { t: 'edit-reject', commandId: held.command.commandId, reason: 'conflict', rev: foreign.after.rev },
    ]);
    assert.equal(historyState(watch).rev, foreign.after.rev, 'Rejected Undo creates no revision');
    assert.deepEqual(historyState(watch).design, foreign.after.design);
    assert.equal(historyView(watch).undo?.id, head.id, 'Rejection does not consume the retained history entry');

    console.log('History conflict: retained action is reviewed without silently rebasing it');
    await guest.getByText('Saved rejected edits', { exact: true }).click();
    await guest.getByRole('button', { name: 'Load saved edits', exact: true }).click();
    await guest.getByLabel('Choose saved edit').selectOption(held.command.commandId);
    const count = watch.commands.length;
    await guest.getByRole('button', { name: 'Review history action', exact: true }).click();
    await guest
      .getByText('Your undo or redo was retained. Review your current history, then choose Undo or Redo again.', {
        exact: true,
      })
      .waitFor();
    assert.equal(watch.commands.length, count, 'Reviewing the saved command does not send a changed envelope');
    const retry = await historyReverse(
      guest,
      [watch, ...peers],
      'undo',
      movedDesign(own.before.design, [ids[0]], 10, 0),
    );
    assert.notEqual(retry.command.commandId, held.command.commandId, 'Explicit current Undo is a fresh command');
    assert.equal(retry.command.edit?.id, held.command.edit?.id);
    assert.equal(retry.command.expectedRev, foreign.after.rev);
    assert.deepEqual(errors, []);
    await historyShot(guest, 'revision-conflict-reviewed');
  } catch (error) {
    console.error('History conflict failure:', error, watch.states.at(-1), watch.commands.slice(-4));
    await historyShot(guest, 'conflict-failure').catch(() => undefined);
    throw error;
  } finally {
    await context.close();
  }
}
