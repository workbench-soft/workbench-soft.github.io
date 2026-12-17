import { compactLibrary, expandedLibrary, quickLibraryKinds } from '../../kinetic/library-presentation.ts';
import { useSearchNames } from '../../kinetic/library-search-names.ts';
import type { Kind } from '../../shared/machine.ts';
import { defaultLibraryFilter, libraryMatcher, type LibraryRow } from '../../kinetic/library-model.ts';
import { LibraryEntry } from './LibraryEntry.tsx';
import { MissionPartsSummary, MissionEditReason } from './MissionPartsSummary.tsx';
import { LibraryTiles } from './LibraryTiles.tsx';
import { MissionPartRail } from './MissionPartRail.tsx';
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
};

export function PartsGrid(props: Props) {
  const { room, sandbox = false, preferBasics = false, rows, selected, canEdit, onSelect, reason = '' } = props;
  const { preferences, remember, favorite } = usePartPreferences(onSelect);
  const { filter, setFilter, scope, setScope, guided, switchBasics } = useLessonLibrary(room, sandbox, preferBasics);
  const searching = useSearchNames(filter.query);
  const compact = compactLibrary.value;
  const quick = compact && !expandedLibrary.value;
  const allowedKinds = collectionKinds(scope, preferences, guided?.kinds);
  const matches = libraryMatcher(filter);
  const quickKinds = quick && sandbox && scope === 'all' && !searching ? quickLibraryKinds(preferences) : null;
  const visible = rows.filter((row) => matches(row) && (allowedKinds ?? quickKinds)?.has(row.kind) !== false);
  const ordered = collectionOrder(rows, quick && scope === 'all' ? 'recent' : scope, preferences);
  const unavailable = rows.filter((row) => !row.allowed).length;
  const filtered = taskPartsFiltered(filter, scope);
  const grouped = sandbox && scope === 'all' && !quick;
  const t = partsPanelCopy();
  const resultClass = !sandbox && visible.length && !filtered ? 'library-results-quiet' : 'library-results';
  function reset() {
    setScope('all');
    setFilter(defaultLibraryFilter);
  }
  if (!sandbox && quick) return <MissionPartRail {...props} rows={ordered} onSelect={remember} reason={reason} />;
  return (
    <>
      {!quick && !sandbox && <MissionPartsSummary rows={rows} filter={filter} scope={scope} onReset={reset} />}
      {!quick && sandbox && <LibraryEntry reason={reason} />}
      {!quick && sandbox && scope !== 'lesson' && (
        <BasicPartsNotice active={scope === 'basics'} total={rows.length} onSwitch={switchBasics} />
      )}
      <LibraryFilters
        filter={filter}
        scope={scope}
        hasUnavailable={unavailable > 0}
        hasLesson={!!guided}
        hasBasics={sandbox}
        compactOptions={!sandbox && !compact}
        mobileCatalogue={compact ? !quick : undefined}
        onFilter={setFilter}
        onScope={setScope}
        repeat={props.repeat}
        onRepeat={sandbox && !guided ? props.onRepeat : undefined}
      />
      {!quick && <LessonPartsNotice active={scope === 'lesson'} total={rows.length} showAll={reset} />}
      <output id="library-results" class={resultClass} aria-live="polite">
        {visible.length
          ? `${countText(t.lang, visible.length, t.matching)} ${grouped ? t.orderGrouped : t.order}`
          : collectionEmpty(scope, preferences)}
      </output>
      {!sandbox && <MissionEditReason reason={reason} />}
      <LibraryTiles
        rows={ordered}
        visibleKinds={new Set(visible.map((row) => row.kind))}
        compact={!sandbox || quick}
        grouped={grouped}
        revealKey={filtered ? JSON.stringify(filter) : ''}
        selected={selected}
        favorites={preferences.favorites}
        canEdit={canEdit}
        onSelect={remember}
        onFavorite={favorite}
      />
      {unavailable > 0 && !filter.showUnavailable && (sandbox || filtered) && (
        <p class="library-availability-help" lang={t.lang}>
          {countText(t.lang, unavailable, t.notSupplied)}
        </p>
      )}
    </>
  );
}
