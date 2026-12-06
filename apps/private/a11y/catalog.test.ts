import { describe, expect, it } from 'vitest';
import { locales, tags } from '../../../src/i18n/locales.ts';
import { createCatalogFixture } from './browser.ts';

const fixture = createCatalogFixture();

async function auditLocales(theme: 'light' | 'dark') {
  expect(locales.length).toBeGreaterThan(0);
  for (const lang of locales) {
    for (const width of [1280, 390]) {
      const current = await fixture.open(theme, lang, width);
      try {
        expect(await current.page.locator('html').getAttribute('lang')).toBe(tags[lang]);
        await expect.soft(current.page, `${theme} ${lang}, ${width}px`).toBeAccessible();
        expect.soft(current.errors, `${theme} ${lang}, ${width}px`).toEqual([]);
      } finally {
        await current.close();
      }
    }
  }
}

describe('Private catalog, light theme', () => {
  it('is accessible', async () => {
    const initial = await fixture.open('light');
    try {
      await expect(initial.page).toBeAccessible();
      expect(initial.errors).toEqual([]);
    } finally {
      await initial.close();
    }
    await auditLocales('light');
  });
});

describe('Private catalog, dark theme', () => {
  it('is accessible', async () => {
    const initial = await fixture.open('dark');
    try {
      await expect(initial.page).toBeAccessible();
      expect(initial.errors).toEqual([]);
    } finally {
      await initial.close();
    }
    await auditLocales('dark');
  });
});

describe('Private catalog language navigation', () => {
  it('is accessible', async () => {
    const current = await fixture.open('dark', 'en', 390);
    try {
      const russian = current.page.locator('nav a[hreflang="ru"]');
      await russian.focus();
      await current.page.keyboard.press('Enter');
      await current.page.waitForURL('**/private/?lang=ru');
      expect(await current.page.locator('html').getAttribute('lang')).toBe('ru');
      expect(await current.page.locator('nav a[aria-current]').getAttribute('hreflang')).toBe('ru');
      await expect(current.page).toBeAccessible();
      expect(current.errors).toEqual([]);
    } finally {
      await current.close();
    }
  });
});
