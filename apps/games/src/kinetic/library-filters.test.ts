import { describe, expect, it, vi } from 'vitest';
import { LibraryAvailability } from '../components/kinetic/LibraryAvailability.tsx';
import { LibraryFilters } from '../components/kinetic/LibraryFilters.tsx';
import { defaultLibraryFilter, type LibraryFilter } from './library-model.ts';
import { libraryElements } from './library-vnode-test-support.ts';

describe('Native library discovery filters', () => {
  it('keeps Available only and Show unavailable parts mutually exclusive without discarding the query or category', () => {
    for (const key of ['availableOnly', 'showUnavailable'] as const) {
      const filter = {
        ...defaultLibraryFilter,
        query: 'cog',
        category: 'Power',
        availableOnly: true,
        showUnavailable: true,
      };
      const onFilter = vi.fn<(next: LibraryFilter) => void>();
      const controls = libraryElements(LibraryAvailability({ filter, hasUnavailable: true, onFilter })).filter(
        (node) => node.type === 'input',
      );
      const input = controls[key === 'availableOnly' ? 0 : 1];
      (input.props.onChange as (event: object) => void)({ currentTarget: { checked: true } });
      expect(onFilter).toHaveBeenCalledExactlyOnceWith({
        ...filter,
        availableOnly: key === 'availableOnly',
        showUnavailable: key === 'showUnavailable',
      });
    }
  });

  it('omits the mission-only reveal option when every kind is allowed', () => {
    const controls = libraryElements(
      LibraryAvailability({ filter: defaultLibraryFilter, hasUnavailable: false, onFilter: () => {} }),
    );
    expect(controls.filter((node) => node.type === 'input')).toHaveLength(1);
  });

  it('uses a labelled search input with purpose/material help and distinct named category/collection controls', () => {
    const controls = libraryElements(
      LibraryFilters({
        filter: defaultLibraryFilter,
        scope: 'all',
        hasUnavailable: true,
        onFilter: () => {},
        onScope: () => {},
      }),
    );
    expect(controls.find((node) => node.type === 'input')?.props).toMatchObject({
      id: 'parts-search',
      type: 'search',
      'aria-describedby': 'parts-search-help',
    });
    expect(controls.find((node) => node.type === 'label')?.props.htmlFor).toBe('parts-search');
    expect(controls.filter((node) => node.type === 'select').map((node) => node.props['aria-label'])).toEqual([
      'Part category',
      'Part collection',
    ]);
    expect(controls.find((node) => node.props.id === 'parts-search-help')?.props.children).toContain('wood');
  });
});
