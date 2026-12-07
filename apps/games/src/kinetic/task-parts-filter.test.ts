import { describe, expect, it } from 'vitest';
import { taskPartsFiltered } from './task-parts-filter.ts';
import { defaultLibraryFilter } from './library-model.ts';

describe('Task stock result summary', () => {
  it('keeps the unfiltered task stock summary primary', () => {
    expect(taskPartsFiltered(defaultLibraryFilter, 'all')).toBe(false);
    expect(taskPartsFiltered({ ...defaultLibraryFilter, query: '  ' }, 'all')).toBe(false);
  });
  it('keeps actual filter results prominent', () => {
    expect(taskPartsFiltered(defaultLibraryFilter, 'favorites')).toBe(true);
    expect(taskPartsFiltered({ ...defaultLibraryFilter, query: 'cog' }, 'all')).toBe(true);
    expect(taskPartsFiltered({ ...defaultLibraryFilter, category: 'Power' }, 'all')).toBe(true);
    expect(taskPartsFiltered({ ...defaultLibraryFilter, availableOnly: true }, 'all')).toBe(true);
    expect(taskPartsFiltered({ ...defaultLibraryFilter, showUnavailable: true }, 'all')).toBe(true);
  });
});
