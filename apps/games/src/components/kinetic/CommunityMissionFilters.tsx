import type { CommunityFilters, CommunitySort } from '../../kinetic/community-filters.ts';
import { DEFAULT_COMMUNITY_FILTERS } from '../../kinetic/community-filters.ts';
import { communityBrowserCopy } from '../../kinetic/community-browser-copy.ts';
import { countText } from '../../kinetic/i18n/count-text.ts';

type Props = {
  filters: CommunityFilters;
  categories: string[];
  onChange: (value: CommunityFilters) => void;
};
export function CommunityMissionFilters({ filters, categories, onChange }: Props) {
  const { lang, filters: t } = communityBrowserCopy();
  return (
    <div class="campaign-filters community-filters">
      <label>
        {t.search}
        <input
          type="search"
          maxLength={100}
          value={filters.query}
          onInput={(event) => onChange({ ...filters, query: event.currentTarget.value })}
        />
      </label>
      <label>
        {t.category}
        <select
          value={filters.category}
          onChange={(event) => onChange({ ...filters, category: event.currentTarget.value })}
        >
          <option value="">{t.allCategories}</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t.budget}
        <select
          value={String(filters.budget)}
          onChange={(event) => onChange({ ...filters, budget: Number(event.currentTarget.value) })}
        >
          <option value="0">{t.anyBudget}</option>
          {[5, 15, 40].map((n) => (
            <option key={n} value={String(n)}>
              {countText(lang, t.upTo, n)}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t.duration}
        <select
          value={String(filters.seconds)}
          onChange={(event) => onChange({ ...filters, seconds: Number(event.currentTarget.value) })}
        >
          <option value="0">{t.anyDuration}</option>
          {[5, 10, 15].map((n) => (
            <option key={n} value={String(n)}>
              {countText(lang, t.within, n)}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t.sort}
        <select
          value={filters.sort}
          onChange={(event) => onChange({ ...filters, sort: event.currentTarget.value as CommunitySort })}
        >
          <option value="newest">{t.newest}</option>
          <option value="title">{t.title}</option>
          <option value="budget">{t.fewest}</option>
          <option value="duration">{t.shortest}</option>
        </select>
      </label>
      <button type="button" onClick={() => onChange(DEFAULT_COMMUNITY_FILTERS)}>
        {t.clear}
      </button>
    </div>
  );
}
