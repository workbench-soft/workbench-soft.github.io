import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { assertNoticeClear, closePanels, visibleControl } from './kinetic-panel-smoke-support.ts';
import { latest, type GroupWatch } from './kinetic-group-observer.ts';
import { expectGroup, groupIds, groupShot, selectGroup } from './kinetic-group-support.ts';

export async function groupNoticeSmoke(page: Page, watches: GroupWatch[], ids: string[]) {
  console.log('Group accessibility: native Tab and End reach and scroll the mobile instruction');
  await closePanels(page);
  await page.locator('#select').click();
  await selectGroup(page, ids);
  const selected = await groupIds(page);
  const before = latest(watches[0]);
  const baseline = watches.map((watch) => watch.edits.length);
  const notice = page.locator('#notice');
  // At 320 × 300 the short-height reflow caps notices at 24px.
  // Use the real responsive layout rather than assuming a tall phone overflows.
  const viewport = page.viewportSize();
  assert.ok(viewport);
  await page.setViewportSize({ width: 320, height: 300 });
  await page.waitForFunction(() => {
    const node = document.getElementById('notice');
    return node && getComputedStyle(node).maxHeight === '24px';
  });
  const metrics = await notice.evaluate((node) => ({ height: node.clientHeight, content: node.scrollHeight }));
  assert.ok(metrics.content > metrics.height, 'Short-height notice must overflow: ' + JSON.stringify(metrics));
  await page.locator('#play').focus();
  let reached = false;
  for (let step = 0; step < 6 && !reached; step++) {
    await page.keyboard.press('Tab');
    reached = await notice.evaluate((node) => node === document.activeElement);
  }
  assert.equal(reached, true, 'Native Tab reaches the notice from nearby simulation controls');
  await page.keyboard.press('End');
  await page.waitForFunction(() => (document.getElementById('notice')?.scrollTop ?? 0) > 0);
  assert.equal(await notice.evaluate((node) => node === document.activeElement), true);
  for (const control of [notice, page.locator('#close-inspector'), page.locator('#play')])
    await visibleControl(page, control);
  await assertNoticeClear(page, 'inspector');
  const [message, transport] = await Promise.all([
    notice.boundingBox(),
    page.locator('#transport-panel').boundingBox(),
  ]);
  assert.ok(message && transport);
  const overlapX =
    Math.min(message.x + message.width, transport.x + transport.width) - Math.max(message.x, transport.x);
  const overlapY =
    Math.min(message.y + message.height, transport.y + transport.height) - Math.max(message.y, transport.y);
  assert.ok(overlapX <= 1 || overlapY <= 1, 'The focusable instruction stays clear of all Run controls');
  await expectGroup(page, selected);
  assert.deepEqual(
    watches.map((watch) => watch.edits.length),
    baseline,
    'Notice keyboard navigation sends no editor command',
  );
  for (const watch of watches) {
    assert.equal(latest(watch).rev, before.rev);
    assert.deepEqual(latest(watch).design, before.design);
  }
  await groupShot(page, 'notice-keyboard-scroll');
  await page.setViewportSize(viewport);
}
