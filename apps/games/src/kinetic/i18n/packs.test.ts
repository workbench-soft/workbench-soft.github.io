import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineCopy } from './define.ts';
import { chosenLang, kineticLang, showEnglish } from './lang.ts';
import type { LanguagePack } from './pack-loaders.ts';
import { loadLanguagePack } from './packs.ts';

// What the browser build leaves of a catalogue: the name and English.
const stripped = (name: string) =>
  (defineCopy as (name: string, en: { run: string }) => (locale?: string) => { lang: string; run: string })(name, {
    run: 'Run',
  });

describe('language files', () => {
  afterEach(() => {
    showEnglish(false);
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('reads a stripped catalogue from the loaded language', async () => {
    await loadLanguagePack('de', { de: async () => ({ default: { 'test.pack.de': { run: 'Starten' } } }) });
    expect(stripped('test.pack.de')('de')).toEqual({ lang: 'de', run: 'Starten' });
  });

  it('marks text without its language as English', () => {
    expect(stripped('test.pack.none')('ko')).toEqual({ lang: 'en', run: 'Run' });
  });

  it('shows the page in English after a failed load and keeps the choice', async () => {
    vi.stubGlobal('location', { search: '?lang=ru' });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await loadLanguagePack('ru', { ru: () => Promise.reject(new Error('offline')) });
    expect(kineticLang()).toBe('en');
    expect(chosenLang()).toBe('ru');
  });

  it('loads nothing for English', async () => {
    const ru = vi.fn<() => Promise<{ default: LanguagePack }>>();
    await loadLanguagePack('en', { ru });
    expect(ru).not.toHaveBeenCalled();
    expect(kineticLang('en')).toBe('en');
  });
});
