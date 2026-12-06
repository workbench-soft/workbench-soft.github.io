import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import type { Page } from 'playwright';
import { accessibilitySmoke } from './kinetic-smoke-accessibility.ts';
import {
  assertNoticeClear,
  closePanels,
  openPanel,
  paint,
  panelExpanded,
  visibleControl,
} from './kinetic-panel-smoke-support.ts';

export async function panelLayoutSmoke(page: Page) {
  console.log('Panels: six viewport sizes and 320 px reflow-equivalent viewport');
  const sizes = [
    [360, 640],
    [390, 844],
    [844, 390],
    [768, 1024],
    [1280, 800],
    [1920, 1080],
    [320, 640],
  ];
  const directory = process.env.KINETIC_SCREENSHOT_DIR;
  if (directory) await mkdir(directory, { recursive: true });
  for (const [width, height] of sizes) {
    console.log(`Panels: layout ${width}x${height}`);
    await page.setViewportSize({ width, height });
    await paint(page);
    await closePanels(page);
    for (const id of ['toggle-library', 'toggle-inspector', 'play', 'view-options'])
      await visibleControl(page, page.locator('#' + id));
    const board = await page.locator('#board').boundingBox();
    assert.ok(board && board.width >= 140 && board.height >= 80, 'Canvas retains a usable drawing area');
    const ids = await page.locator('[id]').evaluateAll((nodes) => nodes.map((node) => node.id));
    assert.equal(new Set(ids).size, ids.length, 'Responsive presentation never duplicates mounted IDs');
    if (directory) await page.screenshot({ path: join(directory, `w07-panels-${width}x${height}.png`) });
    for (const name of ['library', 'inspector'] as const) {
      await openPanel(page, name);
      assert.equal(await page.locator('#toggle-' + name).getAttribute('aria-controls'), name + '-panel');
      if (width <= 850) {
        await panelExpanded(page, name === 'library' ? 'inspector' : 'library', false);
        await visibleControl(page, page.locator('#close-' + name));
        await assertNoticeClear(page, name);
      }
      await visibleControl(page, page.locator('#play'));
      await page.locator('#toggle-' + name).focus();
      assert.equal(await page.locator('#toggle-' + name).evaluate((node) => node === document.activeElement), true);
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        'No horizontal overflow',
      );
      if (directory && [390, 844, 1280].includes(width))
        await page.screenshot({ path: join(directory, `w07-panels-${width}x${height}-${name}.png`) });
      if (width === 390 || width === 1280) await accessibilitySmoke([page]);
    }
  }
  await closePanels(page);
  console.log('Panels: short visual viewport equivalent keeps the focused field, Close and Run reachable');
  for (const [name, field] of [
    ['library', '#parts-search'],
    ['inspector', '#precise-x'],
  ] as const) {
    console.log('Panels: short-height ' + name);
    await page.setViewportSize({ width: 390, height: 844 });
    await openPanel(page, name);
    await page.locator(field).focus();
    await page.setViewportSize({ width: 390, height: 360 });
    await paint(page);
    const layout = await page.locator('.studio-layout').boundingBox();
    assert.ok(layout && layout.height <= 320, 'The editor container enters its short-height presentation');
    await page.locator(field).scrollIntoViewIfNeeded();
    assert.equal(await page.locator(field).evaluate((node) => node === document.activeElement), true);
    for (const selector of [field, '#play', '#close-' + name]) await visibleControl(page, page.locator(selector));
    await assertNoticeClear(page, name);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if (directory) await page.screenshot({ path: join(directory, `w07-panels-390x360-${name}.png`) });
    await page.locator('#close-' + name).click();
    await visibleControl(page, page.locator('#toggle-' + name));
  }
}
