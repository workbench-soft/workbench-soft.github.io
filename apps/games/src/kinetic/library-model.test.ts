import { describe, expect, it } from 'vitest';
import { libraryMatches, libraryRows, type LibraryFilter } from './library-model.ts';

const defaults: LibraryFilter = { query: '', category: 'all', availableOnly: false };

describe('Parts library filters', () => {
  it('matches normalized names, part identifiers and categories', () => {
    const rows = libraryRows([], -1);
    const gear = rows.find((row) => row.kind === 'reverseWheel');
    if (!gear) throw new Error('Missing reverse wheel');
    expect(libraryMatches(gear, { ...defaults, query: '  REVERSE wheel  ' })).toBe(true);
    expect(libraryMatches(gear, { ...defaults, query: 'réverse-wheel' })).toBe(true);
    expect(libraryMatches(gear, { ...defaults, category: 'Power' })).toBe(true);
    expect(libraryMatches(gear, { ...defaults, category: 'Payload' })).toBe(false);
    expect(libraryMatches(gear, { ...defaults, query: 'nonexistent' })).toBe(false);
  });

  it('keeps mission restrictions and filters exhausted parts without changing their stock', () => {
    const ball = libraryRows([], -1).find((row) => row.kind === 'ball');
    if (!ball) throw new Error('Missing ball');
    expect(libraryMatches({ ...ball, allowed: false }, defaults)).toBe(false);
    const exhausted = { ...ball, available: 0, label: '0 left' };
    expect(libraryMatches(exhausted, defaults)).toBe(true);
    expect(libraryMatches(exhausted, { ...defaults, availableOnly: true })).toBe(false);
    expect(exhausted.label).toBe('0 left');
  });
});
