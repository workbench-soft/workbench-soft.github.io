import assert from 'node:assert/strict';
import type { Page } from 'playwright';

export async function librarySmoke(page: Page) {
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
  await favorite.click();
  assert.equal(await favorite.getAttribute('aria-pressed'), 'true');
  await collection.selectOption('favorites');
  await hamster.waitFor({ state: 'visible' });
  await hamster.click();
  await collection.selectOption('recent');
  await hamster.waitFor({ state: 'visible' });
  await page.reload();
  await page.waitForFunction(() => document.getElementById('status')?.textContent === 'Connected');
  await collection.selectOption('favorites');
  await hamster.waitFor({ state: 'visible' });
  assert.equal(await favorite.getAttribute('aria-pressed'), 'true');
  await favorite.click();
  await hamster.waitFor({ state: 'hidden' });
  await collection.selectOption('recent');
  await hamster.waitFor({ state: 'visible' });
  await collection.selectOption('all');
}
