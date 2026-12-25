import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyCommit, historySaved } from './kinetic-history-support.ts';
import { groupPoint } from './kinetic-group-support.ts';
import { closePanels, openPanel, panelExpanded, visibleControl } from './kinetic-panel-smoke-support.ts';
import { mobileBoardTarget, moveAfterRun, resetMobileView } from './kinetic-mobile-ux-pointer.ts';
import { narrowConnectorRail } from './kinetic-narrow-connector-rail.ts';

/** The pause message leaves the notice and the run controls readable. */
async function pauseMessageClear(page: Page) {
  const box = async (selector: string) =>
    (await page.locator(selector).boundingBox()) ?? { x: 0, y: 0, width: 0, height: 0 };
  const message = await box('.run-outcome-paused');
  assert.ok(message.width, 'The pause message is shown');
  for (const selector of ['#notice', '#transport-panel']) {
    const other = await box(selector);
    const apart = other.y + other.height <= message.y || other.y >= message.y + message.height;
    const beside = other.x + other.width <= message.x || other.x >= message.x + message.width;
    assert.ok(!other.width || apart || beside, selector + ' is not under the pause message');
  }
}

export async function mobileUxEditLoop(page: Page, watch: HistoryWatch, touch: boolean) {
  const tap = async (x: number, y: number) => (touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
  await page.locator('button[data-kind="relay"]').click();
  if (touch) await panelExpanded(page, 'library', false);
  await resetMobileView(page);
  const placement = await groupPoint(page, { x: 380, y: 175 });
  await mobileBoardTarget(page, placement, 'Placement target receives input');
  const placed = await historyCommit(page, [watch], () => tap(placement.x, placement.y), undefined, 'put');
  const relay = placed.after.design.parts.find((part) => part.kind === 'relay');
  const source = placed.after.design.parts.find((part) => part.kind === 'manualSwitch');
  assert.ok(relay && source);
  if ((await page.locator('#board').getAttribute('data-tool')) === 'place') {
    if (touch) await page.locator('#quick-cancel-place').tap();
    else await page.keyboard.press('Escape');
  }
  await resetMobileView(page);
  if (page.viewportSize()?.width === 320) {
    await narrowConnectorRail(page);
  }
  const selected = await groupPoint(page, relay);
  await mobileBoardTarget(page, selected, 'Placed relay receives selection input');
  await visibleControl(page, page.locator('#play'));
  await tap(selected.x, selected.y);
  await openPanel(page, 'inspector');
  assert.equal(await page.locator('#part-picker').inputValue(), relay.id);
  await page.locator('.precise-panel > summary').click();
  await page.locator('#precise-angle').fill('15');
  await historyCommit(page, [watch], () => page.locator('#apply-pose').click(), undefined, 'edit');
  await closePanels(page);

  assert.equal(await page.locator('#quick-connect').textContent(), 'Connect parts');
  await page.locator('#quick-connect').click();
  assert.equal(await page.locator('#quick-connect').getAttribute('data-connecting'), 'true');
  await resetMobileView(page);
  const start = await groupPoint(page, source);
  await mobileBoardTarget(page, start, 'Source port receives input');
  await tap(start.x, start.y);
  assert.ok((await page.locator('#connection-status').textContent())?.trim(), 'The touched source port is staged');
  const miss = await groupPoint(page, { x: 750, y: 210 });
  await mobileBoardTarget(page, miss, 'Empty board receives input');
  await tap(miss.x, miss.y);
  assert.equal(await page.locator('#quick-connect').getAttribute('data-connecting'), 'true');
  const end = await groupPoint(page, relay);
  await mobileBoardTarget(page, end, 'Relay port receives input');
  await historyCommit(page, [watch], () => tap(end.x, end.y), undefined, 'link');
  const baseline = historyState(watch).design;
  assert.equal(baseline.links.length, 1);

  for (const [control, phase] of [
    ['play', 'RUNNING'],
    ['pause', 'PAUSED'],
    ['reset', 'EDIT'],
  ]) {
    await page.locator('#' + control).click();
    await page.waitForFunction((expected) => document.getElementById('mode')?.textContent === expected, phase);
    if (touch) {
      assert.equal(await page.locator('#play, #pause').count(), 1);
      const action = phase === 'RUNNING' ? '#pause' : '#play';
      assert.equal(await page.locator(action).isVisible(), true);
    }
    await historySaved(page);
    if (phase === 'PAUSED') await pauseMessageClear(page);
  }
  assert.deepEqual(historyState(watch).design, baseline, 'Run, Pause and Edit retain the saved blueprint');

  await moveAfterRun(page, watch, baseline, relay, touch);
}
