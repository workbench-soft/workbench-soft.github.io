import { expect } from 'vitest';
import { openCatalog, test } from './browser.ts';

let state: { outline: string; focused: boolean };

test.describe('Private download recovery with the retry link focused', () => {
  test.beforeEach(async ({ page }) => {
    await openCatalog(page, 'missing-asset');
    const retry = page.getByRole('link').first();
    await retry.focus();
    state = await retry.evaluate((node) => ({
      outline: getComputedStyle(node).outlineStyle,
      focused: node === document.activeElement,
    }));
  });
  test('outlines the retry link', () => {
    expect(state).toEqual({ outline: 'solid', focused: true });
  });
  test('is accessible', async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});

test.describe('Private download recovery after Tab from the retry link', () => {
  test.beforeEach(async ({ page }) => {
    await openCatalog(page, 'missing-asset');
    await page.getByRole('link').first().focus();
    await page.keyboard.press('Tab');
    state = await page
      .getByRole('link')
      .last()
      .evaluate((node) => ({
        outline: getComputedStyle(node).outlineStyle,
        focused: node === document.activeElement,
      }));
  });
  test('outlines the app list link', () => {
    expect(state).toEqual({ outline: 'solid', focused: true });
  });
  test('is accessible', async ({ page }) => {
    await expect(page).toBeAccessible();
  });
});
