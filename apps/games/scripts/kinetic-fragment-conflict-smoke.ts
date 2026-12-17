import { joinFreeWorkshop } from './kinetic-free-workshop-fixture.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import type { Blueprint } from '../src/shared/machine.ts';
import { selectGroup } from './kinetic-group-support.ts';
import { paint } from './kinetic-panel-smoke-support.ts';
import { until } from './kinetic-smoke-helpers.ts';
import { historyNudge } from './kinetic-history-fixture.ts';
import { emptyHistoryWatch, historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { fragmentFaultRoute } from './kinetic-fragment-fault-route.ts';
import { fragmentInsert, fragmentReady, fragmentShot, selectedFragment } from './kinetic-fragment-support.ts';
import { historyReverse } from './kinetic-history-support.ts';
import { pasteFragmentText } from './kinetic-fragment-text-paste.ts';

export async function fragmentConflictSmoke(a: Page, b: Page, peers: HistoryWatch[], ids: string[]) {
  const context = await a
    .context()
    .browser()!
    .newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage(),
    watch = emptyHistoryWatch();
  const faults = await fragmentFaultRoute(page, watch);
  try {
    await joinFreeWorkshop(a, page);
    await fragmentReady(page, watch);
    const source = selectedFragment(historyState(watch).design, ids.slice(0, 8));
    await selectGroup(page, ids.slice(0, 8));
    faults.holdInsert = true;
    await pasteFragmentText(page, source);
    await until(() => !!faults.held, 'Bulk insertion is held before delivery');
    const held = faults.held!;
    const foreign = await historyNudge(b, [peers[1], peers[0], watch], ids[9], 'right');
    held.release();
    await page.locator('#save-status[data-status="conflict"]').waitFor({ state: 'attached' });
    assert.deepEqual(watch.rejected, [
      { t: 'edit-reject', commandId: held.command.commandId, reason: 'conflict', rev: foreign.after.rev },
    ]);
    assert.deepEqual(historyState(watch).design, foreign.after.design, 'Rejected group inserts nothing');
    await paint(page);
    assert.equal(watch.commands.length, 1, 'A stale fragment is not silently rebased');
    const retry = await fragmentInsert(page, [watch, ...peers], source, () => pasteFragmentText(page, source));
    assert.notEqual(retry.command.commandId, held.command.commandId);
    assert.equal(retry.command.expectedRev, foreign.after.rev);
    const old = new Set((held.command.edit as { fragment: Blueprint }).fragment.parts.map((part) => part.id));
    assert.ok(
      retry.fragment.parts.every((part) => !old.has(part.id)),
      'The explicit fresh operation allocates new identities',
    );
    await fragmentShot(page, 'revision-conflict');
    await historyReverse(page, [watch, ...peers], 'undo', retry.before.design);
  } catch (error) {
    console.error('Fragment conflict failure', error, watch.states.at(-1), watch.commands.slice(-3));
    await fragmentShot(page, 'conflict-failure').catch(() => undefined);
    throw error;
  } finally {
    await context.close();
  }
}
