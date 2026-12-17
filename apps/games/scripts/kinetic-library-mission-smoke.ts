import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { openPanel, paint } from './kinetic-panel-smoke-support.ts';
import { librarySelected, libraryShot, libraryTarget, libraryUniformTiles } from './kinetic-library-browser-support.ts';

export async function libraryMissionSmoke(page: Page) {
  await openPanel(page, 'library');
  const search = page.getByRole('searchbox', { name: 'Find parts' });
  const hamster = page.locator('[data-kind="hamster"]');
  const original = await hamster.elementHandle();
  await hamster.press('Enter');
  await librarySelected(page, 'hamster');
  assert.equal(await search.isVisible(), false, 'Task stock is shown before catalogue filters');
  await page.locator('#library-options > summary').click();
  await search.fill('wood');
  await page.getByText('No matching parts. Change the filters.', { exact: true }).waitFor();
  assert.equal(await page.locator('#library-results').getAttribute('class'), 'library-results');
  const show = page.getByRole('checkbox', { name: 'Show unavailable parts', exact: true });
  if ((await page.locator('#library-options').getAttribute('open')) === null)
    await page.locator('#library-options > summary').click();
  await show.press('Space');
  await page.locator('[data-kind="crate"]').waitFor({ state: 'visible' });
  assert.equal(await page.locator('[data-kind="crate"]').isDisabled(), true);
  assert.equal(await page.locator('[data-kind="timber"]').isDisabled(), true);
  assert.equal(await page.locator('[data-kind="crate"] [data-stock]').textContent(), 'Not in this mission');
  await libraryUniformTiles(page);
  const about = page.getByLabel('About Wooden crate', { exact: true });
  await libraryTarget(page, about);
  const neighbor = page.locator('[data-kind="timber"]');
  const neighborHeight = await neighbor.evaluate((node) => node.getBoundingClientRect().height);
  await about.press('Enter');
  await page.locator('#part-purpose-crate').waitFor({ state: 'visible' });
  assert.equal(await neighbor.evaluate((node) => node.getBoundingClientRect().height), neighborHeight);
  await libraryUniformTiles(page);
  assert.match((await page.locator('#part-purpose-crate').textContent()) ?? '', /wooden box/);
  assert.equal(await page.locator('#part-material-crate').textContent(), 'Material: Wood.');
  assert.equal(await page.locator('#part-size-crate').textContent(), '48 × 48 px');
  const favorite = page.getByRole('button', { name: 'Favorite Wooden crate', exact: true });
  await favorite.press('Space');
  assert.equal(await favorite.getAttribute('aria-pressed'), 'true');
  await librarySelected(page, 'hamster');
  await libraryShot(page, 'mission-unavailable-details');
  await page.getByRole('button', { name: 'Close Wooden crate', exact: true }).press('Enter');
  for (const [query, kind] of [
    ['cog', 'gearSmall'],
    ['tether', 'ropeAnchor'],
    ['lift', 'balloon'],
  ]) {
    await search.fill(query);
    await page.locator('[data-kind="' + kind + '"]').waitFor({ state: 'visible' });
    assert.equal(await search.evaluate((node) => node === document.activeElement), true);
  }
  const category = page.getByRole('combobox', { name: 'Part category' });
  await search.fill('cog');
  await category.selectOption('Payload');
  await page.locator('[data-kind="gearSmall"]').waitFor({ state: 'hidden' });
  await category.selectOption('Power');
  await page.locator('[data-kind="gearSmall"]').waitFor({ state: 'visible' });
  await category.selectOption('all');
  await search.fill('');
  await paint(page);
  assert.equal(await page.locator('.part-tile:visible > .part').first().getAttribute('data-kind'), 'hamster');
  const available = page.getByRole('checkbox', { name: 'Available only', exact: true });
  await available.press('Space');
  assert.equal(await show.isChecked(), false, 'Available-only clears unavailable reveal');
  await page.locator('[data-kind="crate"]').waitFor({ state: 'hidden' });
  await show.press('Space');
  assert.equal(await available.isChecked(), false, 'Unavailable reveal clears available-only');
  await show.uncheck();
  await librarySelected(page, 'hamster');
  assert.equal(await hamster.evaluate((node, prior) => node === prior, original), true);
  await original?.dispose();
}

export async function libraryUnavailableTouch(page: Page) {
  await openPanel(page, 'library');
  const reveal = page.getByRole('checkbox', { name: 'Show unavailable parts', exact: true });
  if (await page.locator('#expand-library[aria-expanded="false"]').isVisible())
    await page.locator('#expand-library').tap();
  if (await page.locator('#library-options > summary').isVisible())
    await page.locator('#library-options > summary').tap();
  await libraryTarget(page, reveal.locator('..'));
  await reveal.locator('..').tap();
  assert.equal(await reveal.isChecked(), true);
  const ball = page.locator('[data-kind="ball"]');
  await ball.waitFor({ state: 'visible' });
  assert.equal(await ball.isDisabled(), true);
  const about = page.getByLabel('About Brass ball', { exact: true });
  await libraryTarget(page, about);
  await about.tap();
  await page.locator('#part-purpose-ball').waitFor({ state: 'visible' });
  await libraryShot(page, 'mission-unavailable-touch');
  await page.getByRole('button', { name: 'Close Brass ball', exact: true }).tap();
  await reveal.locator('..').tap();
  assert.equal(await reveal.isChecked(), false);
}
