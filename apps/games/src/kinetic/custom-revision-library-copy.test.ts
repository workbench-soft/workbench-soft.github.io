import { describe, expect, it } from 'vitest';
import { customRevisionLibraryCopy } from './custom-revision-library-copy.ts';
import { countText } from './i18n/count-text.ts';

const loaded = (locale: string, n: number) => {
  const t = customRevisionLibraryCopy(locale);
  return countText(t.lang, t.loaded, n);
};

describe('revision library count text', () => {
  it('picks the plural form for each count', () => {
    expect(loaded('en', 1)).toBe('1 verified revision loaded.');
    expect(loaded('en', 3)).toBe('3 verified revisions loaded.');
    expect(loaded('ru', 1)).toBe('Загружена 1 проверенная ревизия.');
    expect(loaded('ru', 3)).toBe('Загружены 3 проверенные ревизии.');
    expect(loaded('ru', 5)).toBe('Загружено 5 проверенных ревизий.');
    expect(loaded('ja', 2)).toBe('検証済みリビジョンを 2 件読み込みました。');
  });
});
