import { describe, expect, it } from 'vitest';
import { basicPartKinds, availableCollection, collectionForFilter, collectionKinds } from './basic-parts.ts';
import { defaultLibraryFilter, libraryMatches, libraryOrder, libraryRows } from './library-model.ts';
import { basicPartsCopy } from './basic-parts-copy.ts';
import { libraryOptionsCopy } from './library-options-copy.ts';
import type { LibraryPreferences } from './library-preferences.ts';

describe('Basic parts collection', () => {
  const preferences: LibraryPreferences = { favorites: ['marble'], recent: ['beam'] };

  it('starts with ball and ramp, retains actual stock, and does not change the catalogue', () => {
    const rows = libraryRows([], -1);
    const kinds = collectionKinds('basics', preferences);
    const ordered = libraryOrder(rows, basicPartKinds).filter((row) => kinds?.has(row.kind));
    expect(ordered.map((row) => row.kind)).toEqual(basicPartKinds);
    expect(ordered.every((row) => row.allowed && row.available > 0)).toBe(true);
    expect(rows.length).toBeGreaterThan(ordered.length);
    expect(collectionKinds('all', preferences)).toBeNull();
  });

  it('does not impose basic parts on missions or replace lesson and personal collections', () => {
    expect(availableCollection('basics', false, false)).toBe('all');
    expect(availableCollection('lesson', true, true)).toBe('lesson');
    expect(availableCollection('lesson', false, true)).toBe('all');
    expect(collectionKinds('lesson', preferences, ['ball'])).toEqual(new Set(['ball']));
    expect(collectionKinds('favorites', preferences)).toEqual(new Set(['marble']));
    expect(collectionKinds('recent', preferences)).toEqual(new Set(['beam']));
  });

  it('searches the full catalogue from basics without affecting other collections', () => {
    const filter = { ...defaultLibraryFilter, query: 'steel bearing' };
    expect(collectionForFilter('basics', filter)).toBe('all');
    expect(collectionForFilter('basics', defaultLibraryFilter)).toBe('basics');
    expect(collectionForFilter('favorites', filter)).toBe('favorites');
    const row = libraryRows([], -1).find((item) => item.kind === 'steel')!;
    expect(libraryMatches(row, filter)).toBe(true);
  });

  it.each(['en', 'ru', 'de', 'fr', 'es', 'zh', 'ja', 'ko', 'nb'])('provides accessible labels for %s', (locale) => {
    const copy = basicPartsCopy(locale);
    expect(copy.lang).toBe(locale);
    expect(copy.basic).not.toBe(copy.all);
    expect(copy.hint.length).toBeGreaterThan(0);
    expect(libraryOptionsCopy(locale)).toEqual({ lang: locale, options: expect.any(String) });
    expect(libraryOptionsCopy(locale).options.length).toBeGreaterThan(0);
  });
});
