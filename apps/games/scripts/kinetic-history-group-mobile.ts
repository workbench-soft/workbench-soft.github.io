import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { expectGroup, groupBox, openGroup } from './kinetic-group-support.ts';
import { assertNoticeClear, paint, visibleControl } from './kinetic-panel-smoke-support.ts';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyCommit, historyReverse, historyShot } from './kinetic-history-support.ts';
import { assertGroupCopy } from './kinetic-history-group-support.ts';

export async function historyGroupMobile(page: Page, watches: HistoryWatch[], ids: string[]) {
  console.log('Group actions mobile: native selection, Duplicate/Delete taps and responsive controls');
  await openGroup(page);
  if (await page.locator('#clear-selection').isEnabled()) await page.locator('#clear-selection').tap();
  for (const id of ids) await groupBox(page, id).tap();
  await expectGroup(page, ids);
  const original = historyState(watches[0]).design;
  const copy = await historyCommit(page, watches, () => page.locator('#duplicate').tap(), undefined, 'duplicate-parts');
  const copies = assertGroupCopy(original, copy.after.design, copy.command, ids);
  await expectGroup(page, copies);
  const duplicate = page.locator('#duplicate');
  const node = await duplicate.elementHandle();
  assert.ok(node);
  for (const [width, height] of [
    [360, 640],
    [390, 844],
    [844, 390],
    [768, 1024],
    [1280, 800],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    await page.locator('.studio-layout[data-layout="' + (width <= 850 ? 'compact' : 'wide') + '"]').waitFor();
    await paint(page);
    await openGroup(page);
    for (const id of ['duplicate', 'delete']) {
      const control = page.locator('#' + id);
      await control.scrollIntoViewIfNeeded();
      await visibleControl(page, control);
      const box = await control.boundingBox();
      assert.ok(
        box && box.width >= 44 && box.height >= 44,
        `${id} must have a 44px touch target: ${JSON.stringify({ width, height, box })}`,
      );
      assert.equal(await control.isEnabled(), true);
    }
    if (width <= 850) {
      await visibleControl(page, page.locator('#close-inspector'));
      await assertNoticeClear(page, 'inspector');
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.equal(await node.evaluate((element) => element.isConnected), true, 'The action button stays mounted');
    await expectGroup(page, copies);
    await historyShot(page, `group-actions-${width}x${height}`);
  }
  await page.setViewportSize({ width: 390, height: 360 });
  await page.locator('.studio-layout[data-layout="compact"]').waitFor();
  await paint(page);
  await openGroup(page);
  await page.locator('#delete').scrollIntoViewIfNeeded();
  await visibleControl(page, page.locator('#delete'));
  await historyCommit(page, watches, () => page.locator('#delete').tap(), original, 'delete-parts');
  await expectGroup(page, []);
  await historyReverse(page, watches, 'undo', copy.after.design, () => page.locator('#inspector-history-undo').tap());
  await historyReverse(page, watches, 'redo', original, () => page.locator('#inspector-history-redo').tap());
  await historyShot(page, 'group-actions-390x360');
  await node.dispose();
  await page.setViewportSize({ width: 390, height: 844 });
  await paint(page);
}
