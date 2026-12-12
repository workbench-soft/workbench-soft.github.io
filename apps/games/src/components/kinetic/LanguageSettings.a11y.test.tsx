// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LanguageSettings } from './LanguageSettings.tsx';

const change = vi.fn<(lang: string) => void>();

afterEach(() => render(null, document.body));

describe('Language picker', () => {
  beforeEach(() => {
    change.mockClear();
    render(<LanguageSettings lang="de" onChange={change} />, document.body);
  });

  it('labels the picker in the current language and lists all 9 languages', () => {
    const select = document.querySelector<HTMLSelectElement>('#kinetic-language')!;
    expect(document.querySelector('label')!.textContent).toBe('Sprache');
    expect(Array.from(select.options).map((option) => option.value)).toEqual([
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
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Language picker change', () => {
  beforeEach(() => {
    change.mockClear();
    render(<LanguageSettings lang="de" onChange={change} />, document.body);
    const select = document.querySelector<HTMLSelectElement>('#kinetic-language')!;
    select.focus();
    select.value = 'ja';
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });

  it('reports the chosen language', () => {
    expect(change).toHaveBeenCalledWith('ja');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
