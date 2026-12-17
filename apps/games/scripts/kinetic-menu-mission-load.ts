import assert from 'node:assert/strict';
import type { Browser, Page } from 'playwright';

const missionChunk = '**/_astro/machine-authored-public.*.js';
const menuPath = '/games/kinetic/?lang=ru';

async function waitForCampaign(page: Page) {
  await page.locator('[data-campaign-series="gravity"]').waitFor();
  assert.equal(await page.locator('.main-menu').getAttribute('lang'), 'ru');
  assert.equal(await page.getByText('Загрузка…', { exact: true }).count(), 0);
}

export async function menuMissionLoadSmoke(browser: Browser, origin: string) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const held = Promise.withResolvers<void>();
  try {
    let requests = 0;
    await page.route(missionChunk, async (route) => {
      requests++;
      await held.promise;
      await route.continue();
    });
    await page.goto(origin + menuPath, { waitUntil: 'domcontentloaded' });
    await page.locator('[data-menu-mode="campaigns"]').waitFor({ timeout: 5000 });
    assert.equal(requests, 0, 'The initial menu does not fetch mission data');
    await page.locator('[data-menu-mode="settings"]').click();
    await page.locator('#menu-back').click();
    await page.locator('[data-menu-mode="lessons"]').click();
    await page.locator('.starter-example-grid').waitFor();
    await page.locator('#menu-back').click();
    assert.equal(requests, 0, 'Settings and Lessons do not fetch mission data');
    assert.ok(await page.locator('[data-menu-mode="workshop"]').isEnabled());
    await page.locator('[data-menu-mode="campaigns"]').click();
    await page.getByRole('status').filter({ hasText: 'Загрузка…' }).waitFor();
    assert.equal(await page.locator(':focus').getAttribute('id'), 'menu-back');
    await page.locator('#menu-back').click();
    await page.locator('[data-menu-mode="campaigns"]').click();
    held.resolve();
    await waitForCampaign(page);
    assert.equal(requests, 1, 'Reopening Campaigns shares the pending load');

    await page.unroute(missionChunk);
    await page.route(missionChunk, (route) => route.abort());
    await page.goto(origin + '/games/kinetic-menu/?lang=ru#challenges');
    const reload = page.getByRole('button', { name: 'Перезагрузить' });
    await reload.waitFor();
    assert.ok(await page.getByRole('alert').isVisible());
    await page.locator('#menu-back').click();
    assert.ok(await page.locator('[data-menu-mode="workshop"]').isEnabled());
    await page.locator('[data-menu-mode="campaigns"]').click();
    await reload.waitFor();
    await page.unroute(missionChunk);
    await reload.click();
    await waitForCampaign(page);
    assert.equal(new URL(page.url()).hash, '#campaigns');
    assert.equal(await page.locator('canvas, #editor-layout').count(), 0);
    console.log('KINETIC_MENU_MISSION_LOAD delayed, failed and recovered mission download passed');
  } finally {
    held.resolve();
    await page.close();
  }
}
