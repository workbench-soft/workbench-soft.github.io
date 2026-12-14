import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { visibleControl } from './kinetic-panel-smoke-support.ts';
import { runOptions, runShot } from './kinetic-run-support.ts';

export async function runAccessibility(a: Page, b: Page) {
  for (const [page, viewport] of [
    [a, { width: 1280, height: 800 }],
    [b, { width: 360, height: 640 }],
    [b, { width: 390, height: 844 }],
    [b, { width: 844, height: 390 }],
  ] as const) {
    await page.setViewportSize(viewport);
    // The visual viewport and ResizeObserver update asynchronously on touch rotation.
    // Keep the existing open menu and verify the real layout before hit testing.
    await page.waitForFunction(({ width, height }) => {
      const studio = document.querySelector('.studio-layout');
      if (!studio || innerWidth !== width || innerHeight !== height) return false;
      const box = studio.getBoundingClientRect();
      return box.top >= 0 && box.bottom <= height + 1 && box.width <= width + 1;
    }, viewport);
    await runOptions(page);
    const compact = viewport.width <= 850;
    const running = (await page.locator('#mode').textContent()) === 'RUNNING';
    const primary = compact && running ? 'pause' : 'play';
    assert.equal(await page.locator('#play, #pause').count(), compact ? 1 : 2);
    const controls = ['step', 'run-speed', primary, 'reset', ...(compact ? [] : ['pause'])];
    for (const id of controls) {
      const control = page.locator('#' + id);
      await visibleControl(page, control);
      const box = await control.boundingBox();
      assert.ok(box && box.width >= 24 && box.height >= 24, id + ' meets the minimum target dimensions');
    }
    assert.equal(await page.locator('#run-clock').getAttribute('aria-live'), 'off');
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      'Controls cause no horizontal page overflow',
    );
    await page.locator('#' + primary).focus();
    await page.keyboard.press('Tab');
    assert.equal(
      await page.locator('#step').evaluate((node) => node === document.activeElement),
      true,
      'Step stays in native keyboard order',
    );
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    assert.deepEqual(
      result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
      [],
    );
    await runShot(page, 'controls-' + viewport.width + 'x' + viewport.height);
  }
  await b.setViewportSize({ width: 390, height: 844 });
}
