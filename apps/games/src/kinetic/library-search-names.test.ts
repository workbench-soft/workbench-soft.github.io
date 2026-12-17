import { beforeEach, describe, expect, it, vi } from 'vitest';
import { defaultLibraryFilter, libraryMatcher, libraryRows } from './library-model.ts';
import { loadSearchNames, searchNames } from './library-search-names.ts';

const rows = libraryRows([], -1);
const find = (query: string) => rows.filter(libraryMatcher({ ...defaultLibraryFilter, query })).map((row) => row.kind);

describe('library search in other languages', () => {
  beforeEach(() => {
    searchNames.value = {};
  });

  it('finds parts by name in any language once the names load', async () => {
    expect(find('Короткая балка')).toEqual([]);
    vi.spyOn(console, 'error').mockImplementationOnce(() => {});
    await loadSearchNames(() => Promise.reject(new Error('offline')));
    expect(find('Короткая балка')).toEqual([]);
    await loadSearchNames();
    expect(find('Короткая балка')).toContain('shortBeam');
    expect(find('Messing')).toContain('ball');
    expect(find('short beam')).toContain('shortBeam');
  });
});
