import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { openPanel, paint, panelExpanded, visibleControl } from './kinetic-panel-smoke-support.ts';

async function boardSamples(page: Page) {
  return page.locator('#board').evaluate((board) => {
    const bounds = board.getBoundingClientRect();
    let samples = 0;
    for (let y = bounds.top + 4; y < bounds.bottom; y += 8)
      for (let x = bounds.left + 4; x < bounds.right; x += 8) if (document.elementFromPoint(x, y) === board) samples++;
    return samples;
  });
}

async function assertDocked(page: Page, name: 'library' | 'inspector') {
  const board = await page.locator('#board').boundingBox();
  const panel = await page.locator('#' + name + '-panel').boundingBox();
  assert.ok(board && panel && board.width > 100 && board.height >= 80, 'The board and dock are both visible');
  const overlapWidth = Math.min(board.x + board.width, panel.x + panel.width) - Math.max(board.x, panel.x);
  const overlapHeight = Math.min(board.y + board.height, panel.y + panel.height) - Math.max(board.y, panel.y);
  assert.ok(overlapWidth <= 1 || overlapHeight <= 1, `${name} must stay outside the board`);
}

export async function mobileUxLayout(page: Page, width: number, height: number) {
  const goals = page.locator('#toggle-objective');
  await visibleControl(page, goals);
  assert.equal(await goals.getAttribute('aria-expanded'), String(width > 850));
  if (width <= 850) await goals.click();
  await page.getByText('Immediate relay', { exact: true }).and(page.locator('#objective-title')).waitFor();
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
  await assertDocked(page, 'library');
  for (const id of ['play', 'close-library']) await visibleControl(page, page.locator('#' + id));
  const sheet = await page.locator('#library-panel').boundingBox();
  assert.ok(sheet);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Page fits the viewport');
  if (width <= 850) {
    const search = page.locator('#parts-search');
    const first = page.locator('button.mission-part-choice:not(:disabled)').first();
    await visibleControl(page, first);
    assert.equal(await search.isVisible(), false);
    assert.match((await first.locator('[data-stock]').textContent()) ?? '', /^\d+$/);
    const dockedBoard = await page.locator('#board').boundingBox();
    assert.ok(dockedBoard && sheet.x + sheet.width <= dockedBoard.x + 1, 'Parts is docked to the left');
    assert.ok(sheet.width <= board.width * 0.4 + 1, 'Quick parts retains most of the canvas width');
    const rail = page.locator('.mission-part-rail-list');
    const items = await rail.locator('.mission-part-choice').evaluateAll((nodes) =>
      nodes.map((node) => ({ x: node.getBoundingClientRect().x, y: node.getBoundingClientRect().y })),
    );
    assert.ok(items.every((item, index) => !index || (item.x === items[0].x && item.y > items[index - 1].y)));
    const scroll = page.locator('#library-panel .panel-body');
    assert.equal(await scroll.evaluate((node) => getComputedStyle(node).overflowY), 'auto');
    assert.ok(await scroll.evaluate((node) => node.scrollWidth <= node.clientWidth));
    const after = await boardSamples(page);
    if (width < 600 && width < height)
      assert.ok(after >= before / 2, `${width}×${height}: ${after}/${before} of the canvas receives input`);
    const expand = page.locator('#expand-library');
    await visibleControl(page, expand);
    await expand.click();
    assert.equal(await expand.getAttribute('aria-expanded'), 'true');
    await page.getByRole('combobox', { name: 'Part collection' }).waitFor();
    await assertDocked(page, 'library');
    await visibleControl(page, search);
    await search.fill('relay');
    await page.keyboard.press('Escape');
    await panelExpanded(page, 'library', false);
    await openPanel(page, 'library');
    assert.equal(await search.inputValue(), 'relay');
    await search.fill('');
    if (width === 390) {
      await search.focus();
      await page.setViewportSize({ width, height: 360 });
      await paint(page);
      await assertDocked(page, 'library');
      await visibleControl(page, search);
      await visibleControl(page, page.locator('#close-library'));
      assert.ok(await search.evaluate((node) => document.activeElement === node));
      await page.setViewportSize({ width, height });
      await paint(page);
    }
    await expand.click();
    await openPanel(page, 'inspector', false);
    await panelExpanded(page, 'library', false);
    await assertDocked(page, 'inspector');
    await visibleControl(page, page.locator('#play'));
    await openPanel(page, 'library');
  } else {
    await openPanel(page, 'inspector', false);
    await assertDocked(page, 'inspector');
  }
}
