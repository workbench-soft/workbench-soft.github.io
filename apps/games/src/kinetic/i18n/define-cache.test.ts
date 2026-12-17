// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineCopy } from './define.ts';
import { kineticLang } from './lang.ts';

const sample = { run: 'Run' };
const copy = defineCopy('test.cache', sample, {
  ru: { run: 'Пуск' },
  de: { run: 'Start' },
  fr: { run: 'Lancer' },
  es: { run: 'Iniciar' },
  zh: { run: '运行' },
  ja: { run: '実行' },
  ko: { run: '실행' },
  nb: { run: 'Kjør' },
});

afterEach(() => vi.unstubAllGlobals());

describe('copy lookups on a hot render path', () => {
  it('copies each language once and keeps the result read-only', () => {
    expect(copy('de')).toBe(copy('de-AT'));
    expect(copy('de')).not.toBe(copy('fr'));
    expect(Object.isFrozen(copy('ru'))).toBe(true);
    expect(copy('ru')).toEqual({ lang: 'ru', run: 'Пуск' });
  });

  it('parses the page query once per value and still follows a change', () => {
    const previous = location.href;
    let parses = 0;
    const Native = URLSearchParams;
    vi.stubGlobal(
      'URLSearchParams',
      class extends Native {
        constructor(init?: string) {
          super(init);
          parses += 1;
        }
      },
    );
    try {
      history.replaceState(null, '', '?lang=ja&room=a');
      for (let i = 0; i < 50; i++) expect(kineticLang()).toBe('ja');
      expect(parses).toBe(1);
      history.replaceState(null, '', '?lang=ko&room=a');
      expect(kineticLang()).toBe('ko');
      expect(parses).toBe(2);
    } finally {
      history.replaceState(null, '', previous);
    }
  });
});
