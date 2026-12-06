import { describe, expect, it } from 'vitest';
import { locales, tags } from '../../../src/i18n/locales.ts';
import { createCatalogFixture } from './browser.ts';

const fixture = createCatalogFixture();
describe('Private download recovery', () => {
  it('is accessible', async () => {
    const initial = await fixture.open('light', 'en', 390, 'missing-asset');
    try {
      await expect(initial.page).toBeAccessible();
    } finally {
      await initial.close();
    }
    for (const failure of ['missing-asset', 'unavailable'] as const) {
      for (const theme of ['light', 'dark'] as const) {
        for (const lang of locales) {
          const current = await fixture.open(theme, lang, 390, failure);
          try {
            expect(await current.page.locator('html').getAttribute('lang')).toBe(tags[lang]);
            await expect(current.page).toBeAccessible();
            const links = current.page.getByRole('link');
            expect(await links.first().getAttribute('href')).toBe(`?lang=${lang}`);
            expect(await links.last().getAttribute('href')).toBe(`/private/?lang=${lang}`);
            await links.first().focus();
            expect(await links.first().evaluate((node) => getComputedStyle(node).outlineStyle)).toBe('solid');
            await current.page.keyboard.press('Tab');
            expect(await links.last().evaluate((node) => node === document.activeElement)).toBe(true);
            expect(current.errors).toEqual([]);
          } finally {
            await current.close();
          }
        }
      }
    }
  });
});
