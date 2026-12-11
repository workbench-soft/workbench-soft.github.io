import type { Kind } from '../../shared/machine.ts';
import { defaultLibraryFilter, libraryMatcher, type LibraryRow } from '../../kinetic/library-model.ts';
import { LibraryEntry } from './LibraryEntry.tsx';
import { MissionPartsSummary, MissionEditReason } from './MissionPartsSummary.tsx';
import { LibraryTiles } from './LibraryTiles.tsx';
import { LibraryFilters } from './LibraryFilters.tsx';
import { LessonPartsNotice } from './LessonPartsNotice.tsx';
import { BasicPartsNotice } from './BasicPartsNotice.tsx';
import { collectionOrder, collectionKinds, collectionEmpty } from '../../kinetic/basic-parts.ts';
import { useLessonLibrary } from '../../kinetic/use-lesson-library.ts';
import { usePartPreferences } from '../../kinetic/use-part-preferences.ts';
import { taskPartsFiltered } from '../../kinetic/task-parts-filter.ts';
import { countText } from './count-text.ts';
import { partsPanelCopy } from './parts-panel-copy.ts';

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
  const { room, sandbox = false, preferBasics = false, rows, selected, canEdit, onSelect } = props;
  const { reason = '', onFreeWorkshop } = props;
  const { preferences, remember, favorite } = usePartPreferences(onSelect);
  const { filter, setFilter, scope, setScope, guided, switchBasics } = useLessonLibrary(room, sandbox, preferBasics);
  const allowedKinds = collectionKinds(scope, preferences, guided?.kinds);
  const matches = libraryMatcher(filter);
  const visible = rows.filter((row) => matches(row) && (!allowedKinds || allowedKinds.has(row.kind)));
  const ordered = collectionOrder(rows, scope, preferences);
  const unavailable = rows.filter((row) => !row.allowed).length;
  const visibleKinds = new Set(visible.map((row) => row.kind));
  const mission = !sandbox;
  const filtered = taskPartsFiltered(filter, scope);
  const grouped = sandbox && scope === 'all';
  const t = partsPanelCopy();
  const orderHint = grouped ? t.orderGrouped : t.order;
  const resultClass = mission && visible.length && !filtered ? 'library-results-quiet' : 'library-results';
  const reset = () => {
    setScope('all');
    setFilter(defaultLibraryFilter);
  };
  const entry = (
    <LibraryEntry limited={unavailable > 0} reason={reason} onFreeWorkshop={onFreeWorkshop} mission={mission} />
  );
  return (
    <>
      {mission ? <MissionPartsSummary rows={rows} filter={filter} scope={scope} onReset={reset} /> : entry}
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
      <LessonPartsNotice active={scope === 'lesson'} total={rows.length} showAll={reset} />
      <output id="library-results" class={resultClass} aria-live="polite">
        {visible.length
          ? `${countText(t.lang, visible.length, t.matching)} ${orderHint}`
          : collectionEmpty(scope, preferences)}
      </output>
      {mission && <MissionEditReason reason={reason} />}
      <LibraryTiles
        rows={ordered}
        visibleKinds={visibleKinds}
        compact={mission}
        grouped={grouped}
        revealKey={filtered ? JSON.stringify(filter) : ''}
        selected={selected}
        favorites={preferences.favorites}
        canEdit={canEdit}
        onSelect={remember}
        onFavorite={favorite}
      />
      {unavailable > 0 && !filter.showUnavailable && (!mission || filtered) && (
        <p class="library-availability-help" lang={t.lang}>
          {countText(t.lang, unavailable, t.notSupplied)}
        </p>
      )}
      {mission && entry}
    </>
  );
}
