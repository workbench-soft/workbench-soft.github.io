// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, expect, it, vi } from 'vitest';
import { LanguageSettings } from './LanguageSettings.tsx';
import { bindLanguageSetting, languageUrl, urlLanguage } from '../../kinetic/language-control.ts';

afterEach(() => {
  render(null, document.body);
  document.body.innerHTML = '';
  localStorage.clear();
});

it('labels the picker in the current language and lists all 9 languages', async () => {
  const change = vi.fn<(lang: string) => void>();
  render(<LanguageSettings lang="de" onChange={change} />, document.body);
  const select = document.querySelector<HTMLSelectElement>('#kinetic-language')!;
  expect(document.querySelector('label')!.textContent).toBe('Sprache');
  expect([...select.options].map((option) => option.value)).toEqual([
    'en',
    'ru',
    'de',
    'fr',
    'es',
    'zh',
    'ja',
    'ko',
    'nb',
  ]);
  expect(select.options[1]!.lang).toBe('ru');
  select.focus();
  select.value = 'ja';
  select.dispatchEvent(new Event('change', { bubbles: true }));
  expect(change).toHaveBeenCalledWith('ja');
  await expect(document.body).toBeAccessible();
});

it('saves the choice and reloads with the language in the URL', () => {
  document.body.innerHTML = '<section><div id="shortcut-settings"></div></section>';
  const reload = vi.fn<(href: string) => void>();
  localStorage.setItem('wg-lang', 'fr');
  expect(bindLanguageSetting(reload)).toBe('fr');
  expect(document.documentElement.lang).toBe('fr');
  const select = document.querySelector<HTMLSelectElement>('#language-settings select')!;
  expect(select.nextElementSibling?.textContent).toContain('recharge');
  select.value = 'ko';
  select.dispatchEvent(new Event('change', { bubbles: true }));
  expect(localStorage.getItem('wg-lang')).toBe('ko');
  expect(new URL(reload.mock.calls[0]![0]).searchParams.get('lang')).toBe('ko');
});

it('reads and writes the lang query parameter', () => {
  expect(urlLanguage('?lang=nb&room=x')).toBe('nb');
  expect(urlLanguage('?lang=pt')).toBeUndefined();
  expect(languageUrl('https://x.test/kinetic/?room=a&lang=en', 'zh')).toBe('https://x.test/kinetic/?room=a&lang=zh');
});
