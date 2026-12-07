import { describe, expect, it, vi } from 'vitest';
import { LibraryAvailability } from '../components/kinetic/LibraryAvailability.tsx';
import { LibraryFiltersView } from '../components/kinetic/LibraryFilters.tsx';
import { LibrarySearch } from '../components/kinetic/LibrarySearch.tsx';
import { LibraryOptions } from '../components/kinetic/LibraryOptions.tsx';
import { defaultLibraryFilter, type LibraryFilter } from './library-model.ts';
import { libraryElements } from './library-vnode-test-support.ts';
import type { LibraryScope } from './library-preferences.ts';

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
    const props = {
      filter: defaultLibraryFilter,
      scope: 'all' as const,
      hasUnavailable: true,
      onFilter: () => {},
      onScope: () => {},
    };
    const controls = libraryElements(LibraryFiltersView({ ...props, expanded: false, setExpanded: () => {} }));
    const search = libraryElements(LibrarySearch(props));
    const options = libraryElements(LibraryOptions(props));
    expect(controls.filter((node) => node.type === LibrarySearch)).toHaveLength(1);
    expect(search.find((node) => node.type === 'input')?.props).toMatchObject({
      id: 'parts-search',
      type: 'search',
      'aria-describedby': 'parts-search-help',
    });
    expect(search.find((node) => node.type === 'label')?.props.htmlFor).toBe('parts-search');
    expect(options.filter((node) => node.type === 'select').map((node) => node.props['aria-label'])).toEqual([
      'Part category',
      'Part collection',
    ]);
    expect(search.find((node) => node.props.id === 'parts-search-help')?.props.children).toContain('wood');
    const mission = libraryElements(
      LibraryFiltersView({ ...props, compactOptions: true, expanded: false, setExpanded: () => {} }),
    );
    expect(mission.find((node) => node.type === 'details')?.props.open).toBe(false);
    expect(mission.filter((node) => node.type === LibrarySearch)).toHaveLength(1);
    expect(mission.find((node) => node.type === LibrarySearch)?.props.compact).toBe(true);
  });

  it('closes only basic options by default and preserves explicit disclosure state', () => {
    const props = {
      filter: defaultLibraryFilter,
      scope: 'basics' as const,
      hasUnavailable: false,
      onFilter: () => {},
      onScope: vi.fn<(scope: LibraryScope) => void>(),
      expanded: false,
      setExpanded: vi.fn<(expanded: boolean) => void>(),
    };
    const details = (expanded: boolean) =>
      libraryElements(LibraryFiltersView({ ...props, expanded })).find((node) => node.type === 'details');
    expect(details(false)?.props.open).toBe(false);
    expect(details(true)?.props.open).toBe(true);
    const options = libraryElements(LibraryFiltersView(props)).find((node) => node.type === LibraryOptions);
    if (!options) throw new Error('Missing part collection control');
    (options.props.onScope as (scope: LibraryScope) => void)('basics');
    expect(props.setExpanded).toHaveBeenCalledExactlyOnceWith(true);
    expect(props.onScope).toHaveBeenCalledExactlyOnceWith('basics');
  });
});
