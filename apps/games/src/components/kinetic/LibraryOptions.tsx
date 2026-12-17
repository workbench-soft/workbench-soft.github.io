import type { LibraryFilter } from '../../kinetic/library-model.ts';
import type { LibraryScope } from '../../kinetic/library-preferences.ts';
import { basicPartsCopy } from '../../kinetic/basic-parts-copy.ts';
import { LibraryAvailability } from './LibraryAvailability.tsx';
import { RepeatPlacement } from './RepeatPlacement.tsx';
import { libraryCopy } from './library-copy.ts';

export type LibraryOptionsProps = {
  filter: LibraryFilter;
  scope: LibraryScope;
  hasUnavailable: boolean;
  hasLesson?: boolean;
  hasBasics?: boolean;
  compactOptions?: boolean;
  mobileCatalogue?: boolean;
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
  const t = libraryCopy();
  return (
    <div class="library-options-body" lang={t.lang}>
      <select
        aria-label={t.category}
        value={filter.category}
        onChange={(event) => onFilter({ ...filter, category: event.currentTarget.value })}
      >
        <option value="all">{t.allCategories}</option>
        <option value="Payload">{t.categories.Payload}</option>
        <option value="Structure">{t.categories.Structure}</option>
        <option value="Power">{t.categories.Power}</option>
      </select>
      <select
        aria-label={t.collection}
        value={scope}
        onChange={(event) => onScope(event.currentTarget.value as LibraryScope)}
      >
        {hasLesson && <option value="lesson">{t.lesson}</option>}
        {hasBasics && (
          <option value="basics" lang={copy.lang}>
            {copy.basic}
          </option>
        )}
        <option value="all">{t.all}</option>
        <option value="favorites">{t.favorites}</option>
        <option value="recent">{t.recent}</option>
      </select>
      <LibraryAvailability filter={filter} hasUnavailable={hasUnavailable} onFilter={onFilter} />
      {onRepeat && <RepeatPlacement repeat={repeat} onChange={onRepeat} />}
    </div>
  );
}
