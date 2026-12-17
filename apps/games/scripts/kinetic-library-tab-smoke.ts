import assert from 'node:assert/strict';
import type { Page, Locator } from 'playwright';

export async function libraryTabSmoke(page: Page, search: Locator, ball: Locator, about: Locator) {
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
}
