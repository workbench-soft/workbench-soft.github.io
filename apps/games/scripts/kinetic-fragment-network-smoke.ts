import { joinFreeWorkshop } from './kinetic-free-workshop-fixture.ts';
import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { selectGroup } from './kinetic-group-support.ts';
import { openPanel, paint } from './kinetic-panel-smoke-support.ts';
import { historyReady } from './kinetic-history-support.ts';
import { emptyHistoryWatch, historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { fragmentFaultRoute } from './kinetic-fragment-fault-route.ts';
import { fragmentReady, fragmentShot } from './kinetic-fragment-support.ts';
import { fragmentReplaySmoke } from './kinetic-fragment-replay-smoke.ts';

export async function fragmentNetworkSmoke(source: Page, peers: HistoryWatch[], ids: string[]) {
  const context = await source
    .context()
    .browser()!
    .newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage(),
    watch = emptyHistoryWatch();
  const faults = await fragmentFaultRoute(page, watch);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    faults.unsupported = true;
    await joinFreeWorkshop(source, page);
    await historyReady(page, watch);
    await selectGroup(page, ids);
    const original = historyState(watch).design;
    assert.equal(await page.locator('#paste-selection').isDisabled(), true);
    for (const id of ['duplicate', 'delete'])
      assert.equal(await page.locator('#' + id).isDisabled(), false, 'Deployed group actions retain their capability');
    await page.locator('#board').press('ControlOrMeta+v');
    await paint(page);
    assert.equal(watch.commands.length, 0);
    faults.unsupported = false;
    await page.reload();
    await fragmentReady(page, watch);
    await selectGroup(page, ids);
    faults.offline = true;
    await faults.disconnect!();
    await openPanel(page, 'inspector');
    await page.locator('#selection-edit-note').filter({ hasText: 'Reconnect' }).waitFor({ state: 'attached' });
    for (const id of ['duplicate', 'delete', 'paste-selection'])
      assert.equal(await page.locator('#' + id).isDisabled(), true);
    await page.locator('#board').press('Delete');
    await paint(page);
    assert.equal(watch.commands.length, 0);
    assert.deepEqual(historyState(watch).design, original);
    faults.offline = false;
    await page.reload();
    await fragmentReady(page, watch);
    await fragmentReplaySmoke(page, [watch, ...peers], faults, ids);
    assert.deepEqual(errors, []);
  } catch (error) {
    console.error('Fragment network failure', error, watch.states.at(-1), watch.commands.slice(-3));
    await fragmentShot(page, 'network-failure').catch(() => undefined);
    throw error;
  } finally {
    await context.close();
  }
}
