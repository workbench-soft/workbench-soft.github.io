// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { compareCatalogue } from './catalogue-check.ts';
import { defineCopy, fill, pluralOf } from './define.ts';
import { applyDocumentLang, kineticLang, langOf } from './lang.ts';

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});

describe('Kinetic language', () => {
  it('maps tags to shipped languages', () => {
    expect(langOf('de-AT')).toBe('de');
    expect(langOf('nn-NO')).toBe('nb');
    expect(langOf('no')).toBe('nb');
    expect(langOf('zh_Hant')).toBe('zh');
    expect(langOf('pt-BR')).toBeUndefined();
  });

  it('prefers the Games site choice over the browser', () => {
    vi.stubGlobal('navigator', { language: 'ja-JP' });
    expect(kineticLang()).toBe('ja');
    localStorage.setItem('wg-lang', 'ko');
    expect(kineticLang()).toBe('ko');
    expect(kineticLang('fr-CA')).toBe('fr');
    expect(kineticLang('pt')).toBe('en');
  });

  it('prefers a valid URL language over a saved choice', () => {
    const previous = location.href;
    localStorage.setItem('wg-lang', 'ko');
    try {
      history.replaceState(null, '', '?lang=de');
      expect(kineticLang()).toBe('de');
      expect(kineticLang('fr-CA')).toBe('fr');
      history.replaceState(null, '', '?lang=pt');
      expect(kineticLang()).toBe('ko');
    } finally {
      history.replaceState(null, '', previous);
    }
  });

  it('sets the document language', () => {
    expect(applyDocumentLang('ru')).toBe('ru');
    expect(document.documentElement.lang).toBe('ru');
  });
});

describe('defineCopy', () => {
  const copy = defineCopy(
    'test.sample',
    { run: 'Run machine' },
    {
      ru: { run: 'Запустить механизм' },
      de: { run: 'Maschine starten' },
      fr: { run: 'Lancer la machine' },
      es: { run: 'Poner en marcha' },
      zh: { run: '运行机器' },
      ja: { run: '装置を動かす' },
      ko: { run: '기계 실행' },
      nb: { run: 'Start maskinen' },
    },
  );

  it('resolves a language with English fallback', () => {
    expect(copy('ru')).toEqual({ lang: 'ru', run: 'Запустить механизм' });
    expect(copy('pt')).toEqual({ lang: 'en', run: 'Run machine' });
  });

  it('fills placeholders and picks plural forms', () => {
    expect(fill('{n} parts', { n: 3 })).toBe('3 parts');
    expect(fill('{missing}', {})).toBe('{missing}');
    expect([1, 3, 5].map((n) => pluralOf('ru', n))).toEqual(['one', 'few', 'many']);
  });
});

describe('compareCatalogue', () => {
  it('reports gaps, placeholders and English left in place', () => {
    expect(compareCatalogue('de', { a: 'Hi {n}' }, { a: 'Hallo' })).toEqual(['a: placeholders differ']);
    expect(compareCatalogue('fr', { a: 'Run machine' }, { a: 'Run machine' })).toEqual(['a: English text left']);
    expect(compareCatalogue('ru', { a: 'Close' }, { a: 'Close' })).toEqual(['a: English text left']);
    expect(compareCatalogue('de', { a: 'Position' }, { a: 'Position' })).toEqual([]);
    expect(compareCatalogue('ja', { a: ['x', 'y'] }, { a: ['x'] })).toEqual(['a: length 1, English 2']);
    expect(compareCatalogue('ko', { a: 'x', b: 'y' }, { a: 'x' })).toEqual(['(root): keys differ (b)']);
    expect(compareCatalogue('nb', { f: (n: number) => `${n} parts` }, { f: (n: number) => `${n} deler` })).toEqual([]);
  });
});
