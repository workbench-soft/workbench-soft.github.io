import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { openPanel, paint, visibleControl } from './kinetic-panel-smoke-support.ts';
import { librarySelected, libraryShot, libraryTarget } from './kinetic-library-browser-support.ts';
import { accessibilitySmoke } from './kinetic-smoke-accessibility.ts';
import { selectedPartPalette } from './kinetic-a11y-selected-palette.ts';
import { basicCollectionSmoke } from './kinetic-library-basic-smoke.ts';

export async function libraryLayoutSmoke(page: Page) {
  await openPanel(page, 'library');
  await basicCollectionSmoke(page, false, true);
  await page.locator('#repeat-placement').check();
  const search = page.locator('#parts-search');
  await search.fill('brass');
  const ball = page.locator('[data-kind="ball"]');
  await libraryTarget(page, ball);
  await ball.tap();
  await openPanel(page, 'inspector');
  const before = await page.locator('#part-picker option').count();
  await page.locator('#place-center').scrollIntoViewIfNeeded();
  await page.locator('#place-center').tap();
  await page.waitForFunction((count) => document.querySelectorAll('#part-picker option').length === count + 1, before);
  await page.locator('#save-status[data-status="saved"]').waitFor({ state: 'attached' });
  await openPanel(page, 'library');
  const about = page.getByLabel('About Brass ball', { exact: true });
  await about.tap();
  const searchNode = await search.elementHandle();
  const partNode = await ball.elementHandle();
  for (const [width, height] of [
    [360, 640],
    [390, 844],
    [844, 390],
    [768, 1024],
    [1280, 800],
    [1920, 1080],
    [320, 640],
    [390, 360],
  ]) {
    await page.setViewportSize({ width, height });
    await paint(page);
    await openPanel(page, 'library');
    await librarySelected(page, 'ball');
    assert.equal(await search.inputValue(), 'brass');
    assert.equal(await search.evaluate((node, prior) => node === prior, searchNode), true);
    assert.equal(await ball.evaluate((node, prior) => node === prior, partNode), true);
    for (const control of [search, ball, about, page.getByRole('button', { name: 'Favorite Brass ball', exact: true })])
      await libraryTarget(page, control);
    assert.equal(await page.locator('#part-purpose-ball').isVisible(), true);
    if (width <= 850) {
      assert.equal(await page.locator('#expand-library').getAttribute('aria-expanded'), 'true');
      await visibleControl(page, page.locator('#close-library'));
    }
    await visibleControl(page, page.locator('#play'));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const ids = await page.locator('[id]').evaluateAll((nodes) => nodes.map((node) => node.id));
    assert.equal(new Set(ids).size, ids.length, 'Actual catalogue descriptions have unique IDs');
    await about.focus();
    await about.scrollIntoViewIfNeeded();
    await libraryShot(page, `controls-${width}x${height}`);
    if (width === 390 && height === 844) await accessibilitySmoke([page]);
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  await paint(page);
  await openPanel(page, 'library');
  await page.locator('#library-resizer').press('Home');
  for (const control of [ball, about, page.getByRole('button', { name: 'Favorite Brass ball', exact: true })])
    await libraryTarget(page, control);
  await libraryShot(page, 'minimum-panel-width');
  await accessibilitySmoke([page]);
  await search.focus();
  for (const name of ['Part category', 'Part collection', 'Available only']) {
    await page.keyboard.press('Tab');
    assert.equal(
      await page.getByLabel(name, { exact: true }).evaluate((node) => node === document.activeElement),
      true,
    );
  }
  await page.keyboard.press('Tab');
  assert.equal(await page.locator('#repeat-placement').evaluate((node) => node === document.activeElement), true);
  for (const control of [
    page.getByRole('button', { name: 'Expand all', exact: true }),
    page.getByRole('button', { name: 'Collapse all', exact: true }),
    page.locator('.library-category[data-family="balls"] > summary'),
    ball,
  ]) {
    await page.keyboard.press('Tab');
    assert.equal(await control.evaluate((node) => node === document.activeElement), true);
  }
  await page.keyboard.press('Tab');
  assert.equal(await about.evaluate((node) => node === document.activeElement), true);
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce', colorScheme });
    console.log('Selected library palette: ' + JSON.stringify(await selectedPartPalette(page)));
    await libraryShot(page, colorScheme === 'light' ? 'forced-colors' : 'forced-colors-dark');
  }
  await page.emulateMedia({ forcedColors: 'none', reducedMotion: 'no-preference' });
  await searchNode?.dispose();
  await partNode?.dispose();
}
