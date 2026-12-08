import assert from 'node:assert/strict';
import { AxeBuilder } from '@axe-core/playwright';
import type { Page } from 'playwright';
import { selectGroup } from './kinetic-group-support.ts';
import { assertNoticeClear, paint, visibleControl } from './kinetic-panel-smoke-support.ts';
import type { HistoryWatch } from './kinetic-history-observer.ts';
import { historyReverse } from './kinetic-history-support.ts';
import { arrangeCommit, arrangeShot, openArrange } from './kinetic-arrange-support.ts';

export async function arrangeResponsiveSmoke(page: Page, watches: HistoryWatch[], ids: string[]) {
  await selectGroup(page, ids);
  await openArrange(page);
  const rotated = await arrangeCommit(page, watches, ids, { t: 'rotate', angle: -Math.PI / 12 }, () =>
    page.locator('#rotate-selection-left').tap(),
  );
  await historyReverse(page, watches, 'undo', rotated.before.design);
  const input = page.locator('#arrange-angle'),
    node = await input.elementHandle();
  assert.ok(node);
  await input.fill('12,5');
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
    await openArrange(page);
    for (const id of [
      'align-left',
      'distribute-horizontal',
      'rotate-selection-left',
      'arrange-angle',
      'apply-arrange-angle',
    ]) {
      const control = page.locator('#' + id);
      await control.scrollIntoViewIfNeeded();
      await visibleControl(page, control);
      const box = await control.boundingBox();
      assert.ok(box && box.width >= 44 && box.height >= 44, id + ' provides a 44px pointer/touch target');
    }
    assert.equal(await node.evaluate((element) => element.isConnected), true, 'Resize keeps the native input mounted');
    assert.equal(await input.inputValue(), '12,5', 'Resize retains the unsubmitted numeric draft');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if (width <= 850) await assertNoticeClear(page, 'inspector');
    await arrangeShot(page, `controls-${width}x${height}`);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  // Wide-to-compact transitions close the mobile sheet. Wait for the new
  // layout before reading aria-expanded or clicking the native panel toggle.
  await page.locator('.studio-layout[data-layout="compact"][data-open-panel="none"]').waitFor();
  await paint(page);
  await openArrange(page);
  assert.equal(await node.evaluate((element) => element.isConnected), true);
  assert.equal(await input.inputValue(), '12,5', 'Returning to mobile retains the numeric draft');
  await input.focus();
  await input.press('Tab');
  const apply = page.locator('#apply-arrange-angle');
  assert.equal(
    await apply.evaluate((element) => element === document.activeElement && element.matches(':focus-visible')),
    true,
  );
  assert.ok(await apply.evaluate((element) => Number.parseFloat(getComputedStyle(element).outlineWidth) >= 2));
  await input.focus();
  await page.setViewportSize({ width: 390, height: 360 });
  await paint(page);
  await input.scrollIntoViewIfNeeded();
  assert.equal(await node.evaluate((element) => element.isConnected && element === document.activeElement), true);
  await visibleControl(page, input);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await apply.evaluate((element) => getComputedStyle(element).transitionDuration), '0s');
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  assert.deepEqual(
    axe.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((item) => item.target) })),
    [],
  );
  await arrangeShot(page, 'keyboard-focus-short-height-reduced-motion');
  await node.dispose();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
}
