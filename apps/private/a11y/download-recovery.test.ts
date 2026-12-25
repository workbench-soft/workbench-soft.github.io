import type { Page } from 'playwright';
import { expect, inject } from 'vitest';
import { tags } from '../../../src/i18n/locales.ts';
import { openCatalog, test } from './browser.ts';
import { bodyStyle, productionStyle } from './styles.ts';

let style: Awaited<ReturnType<typeof bodyStyle>>;

async function expectRecoveryLinks(page: Page) {
  const lang = inject('lang');
  const links = page.getByRole('link');
  expect(await page.locator('html').getAttribute('lang')).toBe(tags[lang]);
  expect(await links.first().getAttribute('href')).toBe(`?lang=${lang}`);
  expect(await links.last().getAttribute('href')).toBe(`/private/?lang=${lang}`);
}

test.describe('Private download without its installer', () => {
  test.beforeEach(async ({ page }) => {
    await openCatalog(page, 'missing-asset');
    style = await bodyStyle(page);
  });
  test('offers a retry and the app list', async ({ page }) => {
    await expectRecoveryLinks(page);
  });
  test('loads the production styles', () => {
    expect(style).toEqual(productionStyle());
  });
  test('is accessible', async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

test.describe('Private download while the release service is down', () => {
  test.beforeEach(async ({ page }) => {
    await openCatalog(page, 'unavailable');
  });
  test('offers a retry and the app list', async ({ page }) => {
    await expectRecoveryLinks(page);
  });
  test('is accessible', async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});
