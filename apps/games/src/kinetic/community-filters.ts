import type { CommunitySummary } from '../shared/machine-community-summary.ts';
import { PARTS } from '../shared/machine.ts';

export type CommunitySort = 'newest' | 'title' | 'budget' | 'duration';
export type CommunityFilters = {
  query: string;
  category: string;
  budget: number;
  seconds: number;
  sort: CommunitySort;
};

export const DEFAULT_COMMUNITY_FILTERS: CommunityFilters = {
  query: '',
  category: '',
  budget: 0,
  seconds: 0,
  sort: 'newest',
};

export function communityCategories(listings: readonly CommunitySummary[]) {
  return [...new Set(listings.flatMap((item) => item.kinds.map((kind) => PARTS[kind].category)))].toSorted();
}

export function filterCommunity(listings: readonly CommunitySummary[], filters: CommunityFilters) {
  const query = filters.query.trim().toLocaleLowerCase();
  const matches = listings.filter((item) => {
    const kinds = item.kinds.map((kind) => PARTS[kind]);
    const text = [item.title, item.description, ...kinds.map((part) => part.name)].join(' ').toLocaleLowerCase();
    return (
      (!query || text.includes(query)) &&
      (!filters.category || kinds.some((part) => part.category === filters.category)) &&
      (!filters.budget || item.budget <= filters.budget) &&
      (!filters.seconds || item.maxTicks <= filters.seconds * 60)
    );
  });
  switch (filters.sort) {
    case 'title':
      return matches.toSorted((a, b) => a.title.localeCompare(b.title));
    case 'budget':
      return matches.toSorted((a, b) => a.budget - b.budget);
    case 'duration':
      return matches.toSorted((a, b) => a.maxTicks - b.maxTicks);
    default:
      return matches.toReversed();
  }
}
