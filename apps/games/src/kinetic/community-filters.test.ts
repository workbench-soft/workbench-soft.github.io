import { describe, expect, it } from 'vitest';
import { DEFAULT_COMMUNITY_FILTERS as defaults, filterCommunity, communityCategories } from './community-filters.ts';
import type { CommunitySummary } from '../shared/machine-community-summary.ts';

const first: CommunitySummary = {
  listingId: 'a'.repeat(64),
  revisionId: 'b'.repeat(64),
  title: 'Catch the ball',
  description: 'Make a platform',
  budget: 1,
  maxTicks: 900,
  kinds: ['ball', 'beam'],
};
const second: CommunitySummary = {
  ...first,
  listingId: 'c'.repeat(64),
  title: 'Air delivery',
  description: 'Use an air blower',
  budget: 10,
  kinds: ['fan'],
};
describe('Community filters', () => {
  it('filters actual metadata and sorts without mutating the catalog', () => {
    const items = [first, second];
    expect(filterCommunity(items, defaults)).toEqual([second, first]);
    expect(filterCommunity(items, { ...defaults, query: ' PLATFORM ' })).toEqual([first]);
    expect(filterCommunity(items, { ...defaults, category: 'Power' })).toEqual([second]);
    expect(filterCommunity(items, { ...defaults, budget: 5 })).toEqual([first]);
    expect(filterCommunity(items, { ...defaults, seconds: 10 })).toEqual([]);
    expect(filterCommunity(items, { ...defaults, sort: 'budget' })).toEqual([first, second]);
    expect(communityCategories(items)).toContain('Power');
    expect(items).toEqual([first, second]);
  });

  it('filters and sorts by the authored simulation duration', () => {
    const short = { ...second, maxTicks: 300 };
    const items = [first, short];
    expect(filterCommunity(items, { ...defaults, seconds: 5 })).toEqual([short]);
    expect(filterCommunity(items, { ...defaults, sort: 'duration' })).toEqual([short, first]);
  });
});
