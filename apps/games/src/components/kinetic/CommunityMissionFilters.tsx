import type { CommunityFilters, CommunitySort } from '../../kinetic/community-filters.ts';
import { DEFAULT_COMMUNITY_FILTERS } from '../../kinetic/community-filters.ts';

type Props = {
  filters: CommunityFilters;
  categories: string[];
  onChange: (value: CommunityFilters) => void;
};
export function CommunityMissionFilters({ filters, categories, onChange }: Props) {
  return (
    <div class="campaign-filters community-filters">
      <label>
        Search missions
        <input
          type="search"
          maxLength={100}
          value={filters.query}
          onInput={(event) => onChange({ ...filters, query: event.currentTarget.value })}
        />
      </label>
      <label>
        Mechanism category
        <select
          value={filters.category}
          onChange={(event) => onChange({ ...filters, category: event.currentTarget.value })}
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </label>
      <label>
        Complexity (part budget)
        <select
          value={String(filters.budget)}
          onChange={(event) => onChange({ ...filters, budget: Number(event.currentTarget.value) })}
        >
          <option value="0">Any budget</option>
          <option value="5">Up to 5 parts</option>
          <option value="15">Up to 15 parts</option>
          <option value="40">Up to 40 parts</option>
        </select>
      </label>
      <label>
        Maximum mission duration
        <select
          value={String(filters.seconds)}
          onChange={(event) => onChange({ ...filters, seconds: Number(event.currentTarget.value) })}
        >
          <option value="0">Any duration</option>
          <option value="5">5 seconds or less</option>
          <option value="10">10 seconds or less</option>
          <option value="15">15 seconds or less</option>
        </select>
      </label>
      <label>
        Sort missions
        <select
          value={filters.sort}
          onChange={(event) => onChange({ ...filters, sort: event.currentTarget.value as CommunitySort })}
        >
          <option value="newest">Newest submitted first</option>
          <option value="title">Title A–Z</option>
          <option value="budget">Fewest parts first</option>
          <option value="duration">Shortest limit first</option>
        </select>
      </label>
      <button type="button" onClick={() => onChange(DEFAULT_COMMUNITY_FILTERS)}>
        Clear filters
      </button>
    </div>
  );
}
