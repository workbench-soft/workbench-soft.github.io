import { expect } from 'vitest';
import type { Page } from 'playwright';

export async function* navigationStates(page: Page) {
  const menus = page.locator('.nav details.menu');
  for (let index = 0; index < (await menus.count()); index++) {
    const menu = menus.nth(index);
    const summary = menu.locator('summary');
    if (!(await summary.isVisible())) continue;
    await summary.focus();
    await summary.press('Enter');
    expect(await menu.getAttribute('open')).not.toBeNull();
    yield page;
    await menu.locator('a').first().focus();
    yield page;
    await page.keyboard.press('Escape');
    expect(await menu.getAttribute('open')).toBeNull();
    expect(await summary.evaluate((node) => node === document.activeElement)).toBe(true);
    yield page;
  }
  await page.locator('.nav .lang summary').click();
  await page.locator('.nav .lang a[hreflang="de"]').click();
  await page.waitForURL('**/de/');
  expect(await page.locator('html').getAttribute('lang')).toBe('de');
  yield page;
}
