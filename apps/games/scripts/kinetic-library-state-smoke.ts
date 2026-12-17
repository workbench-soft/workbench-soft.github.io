import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { connected } from './kinetic-smoke-helpers.ts';
import { openPanel, paint } from './kinetic-panel-smoke-support.ts';
import { librarySelected, libraryShot } from './kinetic-library-browser-support.ts';

export async function libraryStateSmoke(page: Page) {
  await openPanel(page, 'library');
  const search = page.locator('#parts-search');
  const collection = page.getByRole('combobox', { name: 'Part collection' });
  const ball = page.locator('[data-kind="ball"]');
  const balls = page.locator('.library-category[data-family="balls"]');
  await page.getByRole('button', { name: 'Collapse all', exact: true }).click();
  await ball.waitFor({ state: 'hidden' });
  assert.equal(await balls.getAttribute('open'), null);
  await balls.locator(':scope > summary').press('Enter');
  await ball.waitFor({ state: 'visible' });
  await balls.locator(':scope > summary').press('Space');
  await ball.waitFor({ state: 'hidden' });
  await search.fill('brass');
  await ball.press('Space');
  await librarySelected(page, 'ball');
  const original = await ball.elementHandle();
  await search.fill('no-such-part');
  await ball.waitFor({ state: 'hidden' });
  await search.fill('brass');
  await ball.waitFor({ state: 'visible' });
  assert.equal(await ball.evaluate((node, prior) => node === prior, original), true);
  await librarySelected(page, 'ball');
  const about = page.getByLabel('About Brass ball', { exact: true });
  await about.press('Enter');
  await page.locator('#part-purpose-ball').waitFor({ state: 'visible' });
  await page.getByRole('button', { name: 'Close Brass ball', exact: true }).press('Enter');
  assert.equal(await about.evaluate((node) => node === document.activeElement), true);
  await search.fill('cog');
  await search.fill('brass');
  await search.fill('');
  await page.getByRole('button', { name: 'Expand all', exact: true }).click();
  // The bottom row of the expanded library, whichever part the catalogue ends with.
  const last = page
    .locator('#library-panel')
    .getByRole('button', { name: /^Favorite / })
    .last();
  await last.focus();
  await last.scrollIntoViewIfNeeded();
  const body = page.locator('#library-panel .panel-body');
  const offset = await body.evaluate((node) => node.scrollTop);
  assert.ok(offset > 100, 'Preference updates exercise a scrolled library');
  await last.press('Space');
  await paint(page);
  assert.equal(await last.evaluate((node) => node === document.activeElement), true);
  assert.equal(await body.evaluate((node) => node.scrollTop), offset, 'Favorite update preserves scroll');
  await librarySelected(page, 'ball');
  await page.locator('#toggle-library').click();
  await openPanel(page, 'library');
  assert.equal(await body.evaluate((node) => node.scrollTop), offset, 'Collapsing preserves library scroll');
  await search.fill('wood');
  await collection.selectOption('favorites');
  await page.locator('[data-kind="crate"]').waitFor({ state: 'visible' });
  await page.reload();
  await connected(page);
  await openPanel(page, 'library');
  await collection.selectOption('favorites');
  await page.locator('[data-kind="crate"]').waitFor({ state: 'visible' });
  assert.equal(
    await page.getByRole('button', { name: 'Favorite Wooden crate', exact: true }).getAttribute('aria-pressed'),
    'true',
  );
  await collection.selectOption('recent');
  await ball.waitFor({ state: 'visible' });
  assert.equal(await page.locator('.part-tile:visible > .part').first().getAttribute('data-kind'), 'ball');
  await collection.selectOption('all');
  await libraryShot(page, 'saved-collections');
  await original?.dispose();
}
