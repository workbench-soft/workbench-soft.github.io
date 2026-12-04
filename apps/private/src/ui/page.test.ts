import { describe, expect, it } from 'vitest';
import { locales } from '../../../../src/i18n/locales.ts';
import { pickLang } from '../i18n/index.ts';
import { page } from '../page.ts';
import { renderDocument } from './accessibility.ts';

describe('page', () => {
  it('picks the language from the query, then the browser', () => {
    expect(pickLang('ru', 'de')).toBe('ru');
    expect(pickLang(null, 'fr-CA,fr;q=0.9')).toBe('fr');
    expect(pickLang(null, 'no')).toBe('nb');
    expect(pickLang('xx', 'pt')).toBe('en');
  });

  it('keeps out of search and escapes the email', () => {
    const html = page('en', '<b>@x');
    expect(html).toContain('name="robots" content="noindex,nofollow"');
    expect(html).toContain('&lt;b&gt;@x');
    expect(html).toContain('href="download/suno-download?lang=en"');
    expect(html).not.toContain('github.com');
  });

  it('is accessible', async () => {
    const initial = renderDocument(page('en', 'catalog-audit@example.test'));
    await expect(initial.body).toBeAccessible();
    expect(locales.length).toBeGreaterThan(0);
    for (const lang of locales.filter((value) => value !== 'en')) {
      const document = renderDocument(page(lang, 'catalog-audit@example.test'));
      await expect(document.body).toBeAccessible();
    }
  }, 30_000);
});
