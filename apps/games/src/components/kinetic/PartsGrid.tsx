import type { Kind } from '../../shared/machine.ts';
import { defaultLibraryFilter, libraryMatcher, type LibraryRow } from '../../kinetic/library-model.ts';
import { LibraryEntry } from './LibraryEntry.tsx';
import { MissionPartsSummary } from './MissionPartsSummary.tsx';
import { LibraryTiles } from './LibraryTiles.tsx';
import { LibraryFilters } from './LibraryFilters.tsx';
import { LessonPartsNotice } from './LessonPartsNotice.tsx';
import { BasicPartsNotice } from './BasicPartsNotice.tsx';
import { collectionOrder, collectionKinds, collectionEmpty } from '../../kinetic/basic-parts.ts';
import { useLessonLibrary } from '../../kinetic/use-lesson-library.ts';
import { usePartPreferences } from '../../kinetic/use-part-preferences.ts';

type Props = {
  room: string;
  sandbox?: boolean;
  preferBasics?: boolean;
  repeat?: boolean;
  onRepeat?: (repeat: boolean) => void;
  rows: LibraryRow[];
  selected: Kind | null;
  canEdit: boolean;
  onSelect: (kind: Kind) => void;
  reason?: string;
  onFreeWorkshop?: () => void;
};

export function PartsGrid(props: Props) {
  const {
    room,
    sandbox = false,
    preferBasics = false,
    rows,
    selected,
    canEdit,
    onSelect,
    reason = '',
    onFreeWorkshop,
  } = props;
  const { preferences, remember, favorite } = usePartPreferences(onSelect);
  const { filter, setFilter, scope, setScope, guided, switchBasics } = useLessonLibrary(room, sandbox, preferBasics);
  const allowedKinds = collectionKinds(scope, preferences, guided?.kinds);
  const matches = libraryMatcher(filter);
  const visible = rows.filter((row) => matches(row) && (!allowedKinds || allowedKinds.has(row.kind)));
  const ordered = collectionOrder(rows, scope, preferences);
  const unavailable = rows.filter((row) => !row.allowed).length;
  const visibleKinds = new Set(visible.map((row) => row.kind));
  const mission = !sandbox;
  const entry = <LibraryEntry limited={unavailable > 0} reason={reason} onFreeWorkshop={onFreeWorkshop} />;
  return (
    <>
      {mission ? (
        <MissionPartsSummary rows={rows} filter={filter} scope={scope} onReset={() => {
          setScope('all');
          setFilter(defaultLibraryFilter);
        }} />
      ) : entry}
      {sandbox && scope !== 'lesson' && (
        <BasicPartsNotice active={scope === 'basics'} total={rows.length} onSwitch={switchBasics} />
      )}
      <LibraryFilters
        filter={filter}
        scope={scope}
        hasUnavailable={unavailable > 0}
        hasLesson={!!guided}
        hasBasics={sandbox}
        compactOptions={mission}
        onFilter={setFilter}
        onScope={setScope}
        repeat={props.repeat}
        onRepeat={sandbox && !guided ? props.onRepeat : undefined}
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
      {mission && reason && <p class="mission-parts-reason">{reason}</p>}
      <LibraryTiles
        rows={ordered} visibleKinds={visibleKinds} compact={mission} selected={selected}
        favorites={preferences.favorites} canEdit={canEdit} onSelect={remember} onFavorite={favorite}
      />
      {unavailable > 0 && !filter.showUnavailable && (
        <p class="library-availability-help">{unavailable} parts are not supplied in this mission.</p>
      )}
      {mission && entry}
    </>
  );
}
