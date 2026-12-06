import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { selectGroup } from './kinetic-group-support.ts';
import { assertNoticeClear, openPanel, paint, visibleControl } from './kinetic-panel-smoke-support.ts';
import { historyState, type HistoryWatch } from './kinetic-history-observer.ts';
import { historyReverse } from './kinetic-history-support.ts';
import { openClipboardText } from './kinetic-fragment-fallback-smoke.ts';
import { fragmentInsert, fragmentShot, fragmentText, selectedFragment } from './kinetic-fragment-support.ts';

export async function fragmentMobileSmoke(page: Page, watches: HistoryWatch[], ids: string[]) {
  await selectGroup(page, ids);
  const source = selectedFragment(historyState(watches[0]).design, ids);
  const inserted = await fragmentInsert(
    page,
    watches,
    source,
    () => page.locator('#duplicate').tap(),
    'duplicate-parts',
  );
  await historyReverse(page, watches, 'undo', inserted.before.design, () =>
    page.locator('#inspector-history-undo').tap(),
  );
  await historyReverse(page, watches, 'redo', inserted.after.design, () =>
    page.locator('#inspector-history-redo').tap(),
  );
  await historyReverse(page, watches, 'undo', inserted.before.design);
  await selectGroup(page, ids);
  for (const [width, height] of [
    [360, 640],
    [390, 844],
    [844, 390],
    [768, 1024],
    [1280, 800],
    [1920, 1080],
    [390, 360],
  ]) {
    await page.setViewportSize({ width, height });
    await page.locator('.studio-layout[data-layout="' + (width <= 850 ? 'compact' : 'wide') + '"]').waitFor();
    await paint(page);
    await openPanel(page, 'inspector');
    for (const id of ['copy-selection', 'paste-selection', 'duplicate', 'delete']) {
      const button = page.locator('#' + id);
      await button.scrollIntoViewIfNeeded();
      await visibleControl(page, button);
      const box = await button.boundingBox();
      assert.ok(box && box.width >= 44 && box.height >= 44, id + ' has a 44px touch target');
    }
    await visibleControl(page, page.locator('#play'));
    if (width <= 850) {
      await visibleControl(page, page.locator('#close-inspector'));
      await assertNoticeClear(page, 'inspector');
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.locator('#copy-selection').scrollIntoViewIfNeeded();
    await fragmentShot(page, `controls-${width}x${height}`);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await paint(page);
  await openClipboardText(page);
  const text = page.locator('#clipboard-text');
  await text.fill(fragmentText(source));
  await text.press('Tab');
  const select = page.locator('#select-clipboard-text');
  assert.equal(
    await select.evaluate((node) => node === document.activeElement && node.matches(':focus-visible')),
    true,
  );
  assert.ok(await select.evaluate((node) => Number.parseFloat(getComputedStyle(node).outlineWidth) >= 2));
  await select.press('Space');
  const handle = await text.elementHandle();
  assert.ok(handle);
  await page.setViewportSize({ width: 390, height: 360 });
  await paint(page);
  assert.equal(await handle.evaluate((node) => node.isConnected && node === document.activeElement), true);
  assert.equal(await text.inputValue(), fragmentText(source));
  await text.scrollIntoViewIfNeeded();
  await visibleControl(page, text);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await page.locator('#duplicate').evaluate((node) => getComputedStyle(node).transitionDuration), '0s');
  await fragmentShot(page, 'clipboard-focus-reduced-motion');
  await handle.dispose();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await paint(page);
}
