import assert from 'node:assert/strict';
import { AxeBuilder } from '@axe-core/playwright';
import type { Page } from 'playwright';
import { visibleControl } from './kinetic-panel-smoke-support.ts';
import { traceShot } from './kinetic-trace-support.ts';

export async function traceLayout(page: Page) {
  const sizes = [
    [1280, 800],
    [1920, 1080],
    [320, 640],
    [360, 640],
    [390, 844],
    [844, 390],
    [390, 360],
    [768, 1024],
  ];
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    for (const id of [
      'replay-close',
      'replay-capture-current',
      'replay-import',
      'replay-timeline',
      'replay-play',
      'replay-speed',
      'replay-part',
      'replay-name',
      'replay-save',
      'replay-export',
    ]) {
      const control = page.locator('#' + id);
      await control.scrollIntoViewIfNeeded();
      await visibleControl(page, control);
      const box = await control.boundingBox();
      assert.ok(box && box.width >= 44 && box.height >= 44, id + ' has a 44 px native target');
      assert.equal(
        await control.evaluate((node) => {
          const r = node.getBoundingClientRect();
          return [
            [r.left + 4, r.top + 4],
            [r.right - 4, r.bottom - 4],
          ].every(([x, y]) => {
            const hit = document.elementFromPoint(x, y);
            return hit === node || (hit !== null && node.contains(hit));
          });
        }),
        true,
        id + ' is unclipped within the dialog scrollport',
      );
    }
    assert.equal(
      await page.locator('#replay-dialog').evaluate((node) => node.scrollWidth <= node.clientWidth + 1),
      true,
    );
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    const result = await new AxeBuilder({ page })
      .include('#replay-dialog')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    assert.deepEqual(
      result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
      [],
    );
    await page.locator('#replay-title').scrollIntoViewIfNeeded();
    await traceShot(page, 'dialog-' + width + 'x' + height);
    await page.locator('.replay-controls').scrollIntoViewIfNeeded();
    await traceShot(page, 'timeline-' + width + 'x' + height);
    if (width === 390 && height === 844) {
      await page.getByRole('button', { name: 'Start', exact: true }).tap();
      await page.locator('#replay-play').tap();
      await page.waitForTimeout(300);
      await page.locator('#replay-play').tap();
      assert.ok(
        Number(await page.locator('#replay-timeline').inputValue()) > 0,
        'Native touch starts and pauses the preview',
      );
    }
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ forcedColors: 'active', colorScheme });
    await page.locator('.replay-controls').scrollIntoViewIfNeeded();
    await traceShot(page, 'forced-colors-' + colorScheme);
  }
  await page.emulateMedia({ forcedColors: 'none', colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.locator('#replay-timeline').press('Home');
  assert.equal(await page.locator('#replay-timeline').inputValue(), '0');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  return sizes.map(([width, height]) => width + 'x' + height);
}
