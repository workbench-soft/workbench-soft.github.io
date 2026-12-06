import { useState } from 'preact/hooks';
import type { Kind } from '../../shared/machine.ts';
import { defaultLibraryFilter, libraryMatcher, libraryOrder, type LibraryRow } from '../../kinetic/library-model.ts';
import { LibraryEntry } from './LibraryEntry.tsx';
import { PartTile } from './PartTile.tsx';
import { LibraryFilters } from './LibraryFilters.tsx';
import { LessonPartsNotice } from './LessonPartsNotice.tsx';
import { useLessonLibrary } from '../../kinetic/use-lesson-library.ts';
import {
  browserStorage,
  readPreferences,
  rememberPart,
  savePreferences,
  toggleFavorite,
} from '../../kinetic/library-preferences.ts';

type Props = {
  room: string;
  rows: LibraryRow[];
  selected: Kind | null;
  canEdit: boolean;
  onSelect: (kind: Kind) => void;
  reason?: string;
  onFreeWorkshop?: () => void;
};

export function PartsGrid({ room, rows, selected, canEdit, onSelect, reason = '', onFreeWorkshop }: Props) {
  const [preferences, setPreferences] = useState(() => readPreferences(browserStorage()));
  const { filter, setFilter, scope, setScope, guided } = useLessonLibrary(room);
  const allowedKinds = scope === 'all' ? null : new Set(scope === 'lesson' ? guided?.kinds : preferences[scope]);
  const matches = libraryMatcher(filter);
  const visible = rows.filter((row) => matches(row) && (!allowedKinds || allowedKinds.has(row.kind)));
  const ordered = libraryOrder(rows, scope === 'recent' ? preferences.recent : []);
  const unavailable = rows.filter((row) => !row.allowed).length;
  const empty =
    scope === 'all' || scope === 'lesson' || preferences[scope].length
      ? 'No matching parts. Change the filters.'
      : scope === 'favorites'
        ? 'No favorites yet. Choose All parts and use a Favorite star.'
        : 'No recent parts yet. Choose All parts and select a part.';
  const remember = (kind: Kind) => {
    const next = rememberPart(preferences, kind);
    setPreferences(next);
    savePreferences(browserStorage(), next);
    onSelect(kind);
  };
  const favorite = (kind: Kind) => {
    const next = toggleFavorite(preferences, kind);
    setPreferences(next);
    savePreferences(browserStorage(), next);
  };
  const visibleKinds = new Set(visible.map((row) => row.kind));
  return (
    <>
      <LibraryEntry limited={unavailable > 0} reason={reason} onFreeWorkshop={onFreeWorkshop} />
      <LibraryFilters
        filter={filter}
        scope={scope}
        hasUnavailable={unavailable > 0}
        hasLesson={!!guided}
        onFilter={setFilter}
        onScope={setScope}
      />
      <LessonPartsNotice
        active={scope === 'lesson'}
        total={rows.length}
        showAll={() => {
          setScope('all');
          setFilter(defaultLibraryFilter);
        }}
      />
      <output id="library-results" class="library-results" aria-live="polite">
        {visible.length
          ? `${visible.length} matching ${visible.length === 1 ? 'part' : 'parts'}. Available parts first.`
          : empty}
      </output>
      {unavailable > 0 && !filter.showUnavailable && (
        <p class="library-availability-help">{unavailable} parts are not supplied in this mission.</p>
      )}
      <div class="parts">
        {ordered.map((row) => (
          <PartTile
            key={row.kind}
            row={row}
            selected={selected === row.kind}
            favorite={preferences.favorites.includes(row.kind)}
            visible={visibleKinds.has(row.kind)}
            canEdit={canEdit}
            onSelect={remember}
            onFavorite={favorite}
          />
        ))}
      </div>
    </>
  );
}
