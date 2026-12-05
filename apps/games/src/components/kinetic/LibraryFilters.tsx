import type { LibraryFilter } from '../../kinetic/library-model.ts';
import type { LibraryScope } from '../../kinetic/library-preferences.ts';
import { LibraryAvailability } from './LibraryAvailability.tsx';

type Props = {
  filter: LibraryFilter;
  scope: LibraryScope;
  hasUnavailable: boolean;
  hasLesson?: boolean;
  onFilter: (next: LibraryFilter) => void;
  onScope: (next: LibraryScope) => void;
};

export function LibraryFilters({ filter, scope, hasUnavailable, hasLesson = false, onFilter, onScope }: Props) {
  return (
    <div class="library-filter">
      <label htmlFor="parts-search">Find parts</label>
      <input
        id="parts-search"
        type="search"
        placeholder="Name, material or purpose"
        aria-describedby="parts-search-help"
        value={filter.query}
        onInput={(event) => onFilter({ ...filter, query: event.currentTarget.value })}
      />
      <p id="parts-search-help">Try “wood”, “cog” or “lift”. Size is shown in scene pixels.</p>
      <select
        aria-label="Part category"
        value={filter.category}
        onChange={(event) => onFilter({ ...filter, category: event.currentTarget.value })}
      >
        <option value="all">All categories</option>
        <option value="Payload">Payload</option>
        <option value="Structure">Structure</option>
        <option value="Power">Power</option>
      </select>
      <select
        aria-label="Part collection"
        value={scope}
        onChange={(event) => onScope(event.currentTarget.value as LibraryScope)}
      >
        {hasLesson && <option value="lesson">Lesson parts</option>}
        <option value="all">All parts</option>
        <option value="favorites">Favorites</option>
        <option value="recent">Recent</option>
      </select>
      <LibraryAvailability filter={filter} hasUnavailable={hasUnavailable} onFilter={onFilter} />
    </div>
  );
}
