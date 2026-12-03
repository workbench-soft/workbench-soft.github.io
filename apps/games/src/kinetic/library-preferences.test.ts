import { describe, expect, it } from 'vitest';
import { readPreferences, rememberPart, savePreferences, toggleFavorite } from './library-preferences.ts';

describe('Library preferences', () => {
  it('persists favorites and orders recent choices without duplicates', () => {
    let stored = '';
    const storage = {
      getItem: () => stored,
      setItem: (_key: string, value: string) => {
        stored = value;
      },
    };
    let value = readPreferences(storage);
    value = toggleFavorite(value, 'ball');
    value = rememberPart(rememberPart(rememberPart(value, 'ball'), 'beam'), 'ball');
    savePreferences(storage, value);
    expect(readPreferences(storage)).toEqual({ favorites: ['ball'], recent: ['ball', 'beam'] });
    expect(toggleFavorite(value, 'ball').favorites).toEqual([]);
  });

  it('sanitizes invalid and duplicate stored kinds and handles unavailable storage', () => {
    const data = { favorites: ['ball', 'bad', 'ball'], recent: ['beam', null, 'beam'] };
    expect(readPreferences({ getItem: () => JSON.stringify(data) })).toEqual({
      favorites: ['ball'],
      recent: ['beam'],
    });
    const unavailable = {
      getItem: () => {
        throw new Error('unavailable');
      },
      setItem: () => {
        throw new Error('unavailable');
      },
    };
    expect(readPreferences(unavailable)).toEqual({ favorites: [], recent: [] });
    expect(() => savePreferences(unavailable, { favorites: [], recent: [] })).not.toThrow();
  });
});
