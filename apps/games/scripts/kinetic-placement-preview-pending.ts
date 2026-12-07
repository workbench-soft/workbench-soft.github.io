import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { until } from './kinetic-smoke-helpers.ts';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyCommit } from './kinetic-history-support.ts';
import { openPanel, paint } from './kinetic-panel-smoke-support.ts';
import { previewKind, placementShot } from './kinetic-placement-preview-support.ts';
import type { PlacementHold } from './kinetic-placement-preview-route.ts';

export async function placementPendingSmoke(page: Page, watches: HistoryWatch[], hold: PlacementHold) {
  await previewKind(page, 'ramp', '25');
  const previous = await page.locator('#part-picker').inputValue();
  const result = await historyCommit(
    page,
    watches,
    async () => {
      hold.enabled = true;
      await page.locator('#place-center').click();
      await until(() => !!hold.held, 'The actual authored placement envelope is held before reaching the room');
      assert.equal(await page.locator('#part-picker').inputValue(), previous, 'Pending IDs are never selected early');
      assert.equal(await page.locator('#place-center').isDisabled(), true);
      assert.match((await page.locator('#placement-status').textContent()) ?? '', /pending edit/);
      const commands = watches[0].commands.length;
      await page.locator('#board').press('Enter');
      await paint(page);
      assert.equal(watches[0].commands.length, commands, 'A pending placement cannot submit a second edit');
      await page.locator('#placement-angle').fill('40');
      await placementShot(page, 'pending');
      hold.held!.release();
    },
    undefined,
    'put',
  );
  const inserted = result.command.edit?.part;
  assert.ok(inserted);
  assert.ok(Math.abs(inserted.a - (25 * Math.PI) / 180) < 1e-9, 'The staged angle is immutable');
  assert.equal(await page.locator('#placement-angle').inputValue(), '40', 'A newer draft survives confirmation');
  assert.equal(
    await page.locator('#part-picker').inputValue(),
    previous,
    'A changed preview prevents stale selection adoption',
  );
  assert.ok(historyState(watches[0]).design.parts.some((part) => part.id === inserted.id));
}

export async function placementPhaseSmoke(page: Page, watch: HistoryWatch) {
  await previewKind(page, 'ramp', '45');
  const count = watch.commands.length;
  await page.locator('#play').click();
  await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'RUNNING');
  for (const paused of [false, true]) {
    if (paused) {
      await page.locator('#pause').click();
      await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'PAUSED');
    }
    await openPanel(page, 'inspector');
    const idle = page.locator('#place-panel .placement-panel[data-preview-state="idle"]');
    await idle.waitFor({ state: 'attached' });
    assert.equal(await idle.isVisible(), false, 'Inactive placement controls stay hidden during simulation');
    assert.equal(await page.locator('#placement-angle').count(), 0, 'Starting a run disarms the angle draft');
    assert.equal(await page.locator('#place-center').isDisabled(), true);
    assert.match((await page.locator('#placement-status').textContent()) ?? '', /Reset the simulation/);
    await page.locator('#board').press('Enter');
    await paint(page);
    assert.equal(watch.commands.length, count, 'Run and Pause never enqueue a placement');
  }
  await page.locator('#mode').scrollIntoViewIfNeeded();
  await placementShot(page, 'paused');
  await page.locator('#reset').click();
  await page.waitForFunction(() => document.getElementById('mode')?.textContent === 'EDIT');
  assert.equal(await page.locator('#place-center').isDisabled(), true, 'Run cancels the previous placement draft');
  assert.equal(await page.locator('#placement-angle').count(), 0);
  assert.equal(await page.locator('#place-panel .placement-panel').isVisible(), false);
  await previewKind(page, 'ramp', '45');
  await page.locator('#place-center:enabled').waitFor({ state: 'attached' });
}
