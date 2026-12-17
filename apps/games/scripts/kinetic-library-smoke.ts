import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { openPanel } from './kinetic-panel-smoke-support.ts';

async function showFilters(page: Page) {
  await openPanel(page, 'library');
  if ((await page.locator('#library-options').getAttribute('open')) === null)
    await page.locator('#library-options > summary').click();
}

export async function librarySmoke(page: Page) {
  await showFilters(page);
  const search = page.getByRole('searchbox', { name: 'Find parts' });
  const hamster = page.locator('[data-kind="hamster"]');
  await search.fill('no-such-part');
  await hamster.waitFor({ state: 'hidden' });
  await page.getByText('No matching parts. Change the filters.').waitFor();
  await search.fill('  HAMSTER wheel  ');
  await hamster.waitFor({ state: 'visible' });
  assert.equal(await search.evaluate((node) => node === document.activeElement), true);
  const category = page.getByRole('combobox', { name: 'Part category' });
  await category.selectOption('Payload');
  await hamster.waitFor({ state: 'hidden' });
  await category.selectOption('Power');
  await hamster.waitFor({ state: 'visible' });
  await category.selectOption('all');
  await search.fill('');
  const favorite = page.getByRole('button', { name: 'Favorite Hamster wheel' });
  const collection = page.getByRole('combobox', { name: 'Part collection' });
  const about = page.getByLabel('About Hamster wheel', { exact: true });
  await about.click();
  await favorite.click();
  assert.equal(await favorite.getAttribute('aria-pressed'), 'true');
  await page.getByRole('button', { name: 'Close Hamster wheel', exact: true }).click();
  await collection.selectOption('favorites');
  await hamster.waitFor({ state: 'visible' });
  await hamster.click();
  await collection.selectOption('recent');
  await hamster.waitFor({ state: 'visible' });
  await page.locator('#grid-snap').selectOption('24');
  await page.reload();
  await page.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
  await openPanel(page, 'inspector');
  await showFilters(page);
  assert.equal(await page.locator('#grid-snap').inputValue(), '24');
  await collection.selectOption('favorites');
  await hamster.waitFor({ state: 'visible' });
  await about.click();
  assert.equal(await favorite.getAttribute('aria-pressed'), 'true');
  await favorite.click();
  await page.getByRole('button', { name: 'Close Hamster wheel', exact: true }).click();
  await hamster.waitFor({ state: 'hidden' });
  await collection.selectOption('recent');
  await hamster.waitFor({ state: 'visible' });
  await collection.selectOption('all');
  const objective = page.locator('#toggle-objective[aria-expanded="true"]');
  if (await objective.isVisible()) await objective.click();
  await hamster.dragTo(page.locator('#board'), { targetPosition: { x: 180, y: 180 } });
  await page.waitForFunction(() => document.getElementById('count')?.textContent === '1 / 1');
  await page.locator('#save-status[data-status="saved"]').waitFor({ state: 'attached' });
  const placed = await page.locator('#part-picker').inputValue();
  assert.ok(placed);
  await page.locator('#delete').click();
  await page.waitForFunction(() => document.getElementById('count')?.textContent === '0 / 1');
}
