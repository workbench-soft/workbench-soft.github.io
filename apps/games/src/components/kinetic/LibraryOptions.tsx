import type { LibraryFilter } from '../../kinetic/library-model.ts';
import type { LibraryScope } from '../../kinetic/library-preferences.ts';
import { basicPartsCopy } from '../../kinetic/basic-parts-copy.ts';
import { LibraryAvailability } from './LibraryAvailability.tsx';
import { RepeatPlacement } from './RepeatPlacement.tsx';

export type LibraryOptionsProps = {
  filter: LibraryFilter;
  scope: LibraryScope;
  hasUnavailable: boolean;
  hasLesson?: boolean;
  hasBasics?: boolean;
  compactOptions?: boolean;
  onFilter: (next: LibraryFilter) => void;
  onScope: (next: LibraryScope) => void;
  repeat?: boolean;
  onRepeat?: (value: boolean) => void;
};

export function LibraryOptions({
  filter,
  scope,
  hasUnavailable,
  hasLesson = false,
  hasBasics = false,
  onFilter,
  onScope,
  repeat = true,
  onRepeat,
}: LibraryOptionsProps) {
  const copy = basicPartsCopy();
  return (
    <div class="library-options-body">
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
        {hasBasics && (
          <option value="basics" lang={copy.lang}>
            {copy.basic}
          </option>
        )}
        <option value="all">All parts</option>
        <option value="favorites">Favorites</option>
        <option value="recent">Recent</option>
      </select>
      <LibraryAvailability filter={filter} hasUnavailable={hasUnavailable} onFilter={onFilter} />
      {onRepeat && <RepeatPlacement repeat={repeat} onChange={onRepeat} />}
    </div>
  );
}
