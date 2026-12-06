import { useState } from 'preact/hooks';
import type { Kind } from '../../shared/machine.ts';
import { defaultLibraryFilter, libraryMatcher, type LibraryRow } from '../../kinetic/library-model.ts';
import { LibraryEntry } from './LibraryEntry.tsx';
import { PartTile } from './PartTile.tsx';
import { LibraryFilters } from './LibraryFilters.tsx';
import { LessonPartsNotice } from './LessonPartsNotice.tsx';
import { BasicPartsNotice } from './BasicPartsNotice.tsx';
import { collectionOrder, collectionKinds, collectionEmpty } from '../../kinetic/basic-parts.ts';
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
  sandbox?: boolean;
  preferBasics?: boolean;
  rows: LibraryRow[];
  selected: Kind | null;
  canEdit: boolean;
  onSelect: (kind: Kind) => void;
  reason?: string;
  onFreeWorkshop?: () => void;
};

export function PartsGrid(props: Props) {
  const { room, sandbox = false, preferBasics = false, rows, selected, canEdit, onSelect, reason = '', onFreeWorkshop } =
    props;
  const [preferences, setPreferences] = useState(() => readPreferences(browserStorage()));
  const { filter, setFilter, scope, setScope, guided, switchBasics } = useLessonLibrary(room, sandbox, preferBasics);
  const allowedKinds = collectionKinds(scope, preferences, guided?.kinds);
  const matches = libraryMatcher(filter);
  const visible = rows.filter((row) => matches(row) && (!allowedKinds || allowedKinds.has(row.kind)));
  const ordered = collectionOrder(rows, scope, preferences);
  const unavailable = rows.filter((row) => !row.allowed).length;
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
      {sandbox && scope !== 'lesson' && (
        <BasicPartsNotice active={scope === 'basics'} total={rows.length} onSwitch={switchBasics} />
      )}
      <LibraryFilters
        filter={filter}
        scope={scope}
        hasUnavailable={unavailable > 0}
        hasLesson={!!guided}
        hasBasics={sandbox}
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
          : collectionEmpty(scope, preferences)}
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
