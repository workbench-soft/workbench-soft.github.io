import { expect, inject } from 'vitest';
import { tags } from '../../../src/i18n/locales.ts';
import { openCatalog, test } from './browser.ts';
import { bodyStyle, productionStyle } from './styles.ts';

let style: Awaited<ReturnType<typeof bodyStyle>>;

test.describe('Private catalog at 1280px', () => {
  test.override({ width: 1280 });
  test.beforeEach(async ({ page }) => {
    await openCatalog(page);
    style = await bodyStyle(page);
  });
  test('names its language', async ({ page }) => {
    expect(await page.locator('html').getAttribute('lang')).toBe(tags[inject('lang')]);
  });
  test('loads the production styles', () => {
    expect(style).toEqual(productionStyle());
  });
  test('is accessible', async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

test.describe('Private catalog at 390px', () => {
  test.beforeEach(async ({ page }) => {
    await openCatalog(page);
  });
  test('names its language', async ({ page }) => {
    expect(await page.locator('html').getAttribute('lang')).toBe(tags[inject('lang')]);
  });
  test('is accessible', async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

test.describe('Private catalog language navigation', () => {
  test.beforeEach(async ({ page }) => {
    await openCatalog(page);
    await page.locator('nav a[hreflang="ru"]').focus();
    await page.keyboard.press('Enter');
    await page.waitForURL('**/private/?lang=ru');
  });
  test('switches to Russian', async ({ page }) => {
    expect(await page.locator('html').getAttribute('lang')).toBe('ru');
    expect(await page.locator('nav a[aria-current]').getAttribute('hreflang')).toBe('ru');
  });
  test('is accessible', async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});
