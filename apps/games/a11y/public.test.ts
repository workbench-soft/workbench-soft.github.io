import { describe, expect, it } from 'vitest';
import { ROUTES } from '../src/site/routes.ts';
import { gamePages } from './browser.ts';

describe('Public game pages', () => {
  const { open, close } = gamePages();
  it('is accessible', async () => {
    const page = await open('/games/');
    await expect(page).toBeAccessible();
    await page.locator('[data-join] input').first().fill('bad');
    await page.locator('[data-join] button').first().click();
    expect(
      await page
        .locator('[data-join] input')
        .first()
        .evaluate((input: HTMLInputElement) => input.validity.valid),
    ).toBe(false);
    await expect(page).toBeAccessible();
    await page.locator('[data-create]').first().click();
    await page.waitForURL(/\/games\/r\/[A-HJ-NP-Z2-9]{6}$/);
    await page.locator('.join').waitFor();
    await expect(page).toBeAccessible();
    await close(page);
    for (const path of new Set(Object.values(ROUTES).flatMap(Object.values))) {
      const localized = await open(path);
      await expect.soft(localized).toBeAccessible();
      await localized.locator('footer').scrollIntoViewIfNeeded();
      await expect.soft(localized).toBeAccessible();
      await close(localized);
    }
    const missing = await open('/games/404.html');
    await expect(missing).toBeAccessible();
  });
});
