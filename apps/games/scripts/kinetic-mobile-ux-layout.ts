import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { openPanel, panelExpanded, visibleControl } from './kinetic-panel-smoke-support.ts';

async function boardSamples(page: Page) {
  return page.locator('#board').evaluate((board) => {
    const bounds = board.getBoundingClientRect();
    let samples = 0;
    for (let y = bounds.top + 4; y < bounds.bottom; y += 8)
      for (let x = bounds.left + 4; x < bounds.right; x += 8) if (document.elementFromPoint(x, y) === board) samples++;
    return samples;
  });
}

export async function mobileUxLayout(page: Page, width: number, height: number) {
  const goals = page.locator('#toggle-objective');
  await visibleControl(page, goals);
  const hint = page.locator('#mission-hint');
  await hint.locator('summary').click();
  await goals.click();
  assert.equal(await goals.getAttribute('aria-expanded'), 'false');
  assert.equal(await hint.isVisible(), false);
  await goals.press('Enter');
  assert.equal(await hint.getAttribute('open'), '');
  assert.equal(await page.locator('#objective-details').evaluate((node) => getComputedStyle(node).overflowY), 'auto');
  await goals.click();

  const before = await boardSamples(page);
  const board = await page.locator('#board').boundingBox();
  assert.ok(board);
  await openPanel(page, 'library');
  if (width > 850) await page.locator('#library-options > summary').click();
  for (const id of ['parts-search', 'play', 'close-library']) await visibleControl(page, page.locator('#' + id));
  const sheet = await page.locator('#library-panel').boundingBox();
  assert.ok(sheet);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Page fits the viewport');
  if (width <= 850) {
    const search = page.locator('#parts-search');
    const first = page.locator('button.part:not([hidden]):not(:disabled)').first();
    await visibleControl(page, first);
    if (width < height)
      assert.ok(sheet.height <= board.height * 0.4 + 1, 'Parts starts within 40% of the canvas height');
    const after = await boardSamples(page);
    if (width < height)
      assert.ok(after >= before / 2, `${width}×${height}: ${after}/${before} of the canvas receives input`);
    const expand = page.locator('#expand-library');
    await visibleControl(page, expand);
    await expand.click();
    assert.equal(await expand.getAttribute('aria-expanded'), 'true');
    await page.getByRole('combobox', { name: 'Part collection' }).waitFor();
    await expand.click();
    await search.fill('relay');
    await page.keyboard.press('Escape');
    await panelExpanded(page, 'library', false);
    await openPanel(page, 'library');
    assert.equal(await search.inputValue(), 'relay');
    await search.fill('');
  }
}
