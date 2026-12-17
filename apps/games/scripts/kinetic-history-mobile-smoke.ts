import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { nativeTabTo } from './kinetic-a11y-focus.ts';
import { selectGroup } from './kinetic-group-support.ts';
import { assertNoticeClear, closePanels, openPanel, paint, visibleControl } from './kinetic-panel-smoke-support.ts';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyCommit, historyReverse, historyShot, movedDesign } from './kinetic-history-support.ts';

async function rail(page: Page) {
  await closePanels(page);
  for (const name of ['library', 'inspector']) {
    const toggle = page.locator('#toggle-' + name);
    if ((await toggle.getAttribute('aria-expanded')) === 'true') await toggle.click();
  }
  for (const id of ['history-undo', 'history-redo']) {
    const control = page.locator('#' + id);
    await visibleControl(page, control);
    const box = await control.boundingBox();
    assert.ok(box && box.width >= 44 && box.height >= 44, 'History touch target is at least 44 CSS pixels');
  }
}

export async function historyMobileSmoke(page: Page, watches: HistoryWatch[], ids: string[]) {
  console.log('History mobile: native taps reverse and restore a whole selection');
  await selectGroup(page, ids.slice(0, 2));
  const before = historyState(watches[0]).design;
  const after = movedDesign(before, ids.slice(0, 2), 10, 0);
  await historyCommit(page, watches, () => page.locator('#move-right').tap(), after, 'translate-parts');
  await historyReverse(page, watches, 'undo', before, () => page.locator('#inspector-history-undo').tap());
  await historyReverse(page, watches, 'redo', after, () => page.locator('#inspector-history-redo').tap());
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
    await rail(page);
    if (width === 1280) {
      await page.locator('#board').focus();
      await nativeTabTo(page, '#history-undo');
      // The rail is ordered Parts, Undo, Redo, Inspector; a disabled Redo is skipped.
      await page.locator('#toggle-library').focus();
      await page.keyboard.press('Tab');
      assert.equal(await page.locator('#history-undo').evaluate((node) => node === document.activeElement), true);
    }
    await openPanel(page, 'inspector');
    await page.locator('#inspector-history-undo').scrollIntoViewIfNeeded();
    for (const id of ['inspector-history-undo', 'inspector-history-redo', 'play'])
      await visibleControl(page, page.locator('#' + id));
    if (width <= 850) {
      await visibleControl(page, page.locator('#close-inspector'));
      await assertNoticeClear(page, 'inspector');
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await historyShot(page, `controls-${width}x${height}`);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('.studio-layout[data-layout="compact"]').waitFor();
  await paint(page);
  await openPanel(page, 'inspector');
  const undo = page.locator('#inspector-history-undo');
  await undo.focus();
  const node = await undo.elementHandle();
  assert.ok(node);
  await page.setViewportSize({ width: 390, height: 360 });
  await paint(page);
  await undo.scrollIntoViewIfNeeded();
  assert.equal(await node.evaluate((element) => element.isConnected && element === document.activeElement), true);
  for (const id of ['inspector-history-undo', 'inspector-history-redo', 'close-inspector', 'play'])
    await visibleControl(page, page.locator('#' + id));
  await assertNoticeClear(page, 'inspector');
  await historyReverse(page, watches, 'undo', before, () => undo.press('Space'));
  await historyReverse(page, watches, 'redo', after, () => page.locator('#inspector-history-redo').tap());
  await historyShot(page, 'controls-390x360');
  await node.dispose();
  await page.setViewportSize({ width: 390, height: 844 });
  await paint(page);
}
