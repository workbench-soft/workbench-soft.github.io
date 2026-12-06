import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { visibleControl } from './kinetic-panel-smoke-support.ts';

export async function visibleTutorialControl(page: Page, selector: string) {
  const control = page.locator(selector);
  await control.scrollIntoViewIfNeeded();
  await visibleControl(page, control);
  const visibility = await control.evaluate((node) => {
    const bounds = node.getBoundingClientRect();
    let left = 0,
      top = 0,
      right = innerWidth,
      bottom = innerHeight;
    for (let parent = node.parentElement; parent; parent = parent.parentElement) {
      const style = getComputedStyle(parent);
      const rect = parent.getBoundingClientRect();
      if (/auto|scroll|hidden|clip/.test(style.overflowX)) {
        left = Math.max(left, rect.left + parent.clientLeft);
        right = Math.min(right, rect.left + parent.clientLeft + parent.clientWidth);
      }
      if (/auto|scroll|hidden|clip/.test(style.overflowY)) {
        top = Math.max(top, rect.top + parent.clientTop);
        bottom = Math.min(bottom, rect.top + parent.clientTop + parent.clientHeight);
      }
    }
    return {
      width: bounds.width,
      height: bounds.height,
      unclipped:
        bounds.left >= left - 1 && bounds.top >= top - 1 && bounds.right <= right + 1 && bounds.bottom <= bottom + 1,
    };
  });
  assert.ok(visibility.width >= 44 && visibility.height >= 44, selector + ' retains a 44px target');
  assert.equal(visibility.unclipped, true, selector + ' is fully visible after native scrolling');
}

export async function tutorialNoOverflow(page: Page) {
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  for (const selector of ['.tutorial-dialog[open]', '#tutorial-guide']) {
    const region = page.locator(selector);
    if (await region.count())
      assert.equal(
        await region.evaluate((node) => node.scrollWidth <= node.clientWidth),
        true,
        selector + ' has no horizontal overflow',
      );
  }
}
