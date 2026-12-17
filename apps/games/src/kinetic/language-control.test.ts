// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { bindLanguageSetting, languageUrl, urlLanguage } from './language-control.ts';

const reload = vi.fn<(href: string) => void>();
let boundLang = '';

afterEach(() => {
  render(null, document.body);
  document.body.innerHTML = '';
  localStorage.clear();
});

describe('Saved language setting', () => {
  beforeEach(() => {
    reload.mockClear();
    document.body.innerHTML = '<section><div id="shortcut-settings"></div></section>';
    localStorage.setItem('wg-lang', 'fr');
    boundLang = bindLanguageSetting(reload);
  });

  it('applies the saved language and explains the reload', () => {
    expect(boundLang).toBe('fr');
    expect(document.documentElement.lang).toBe('fr');
    const select = document.querySelector<HTMLSelectElement>('#language-settings select')!;
    expect(select.nextElementSibling?.textContent).toContain('recharge');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Saved language change', () => {
  beforeEach(() => {
    reload.mockClear();
    document.body.innerHTML = '<section><div id="shortcut-settings"></div></section>';
    localStorage.setItem('wg-lang', 'fr');
    bindLanguageSetting(reload);
    const select = document.querySelector<HTMLSelectElement>('#language-settings select')!;
    select.value = 'ko';
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });

  it('saves the choice and reloads with the language in the URL', () => {
    expect(localStorage.getItem('wg-lang')).toBe('ko');
    expect(new URL(reload.mock.calls[0]![0]).searchParams.get('lang')).toBe('ko');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

it('reads and writes the lang query parameter', () => {
  expect(urlLanguage('?lang=nb&room=x')).toBe('nb');
  expect(urlLanguage('?lang=pt')).toBeUndefined();
  expect(languageUrl('https://x.test/kinetic/?room=a&lang=en', 'zh')).toBe('https://x.test/kinetic/?room=a&lang=zh');
});
