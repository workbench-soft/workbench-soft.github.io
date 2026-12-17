import { useLayoutEffect, useRef } from 'preact/hooks';
import type { Kind } from '../../shared/machine.ts';
import type { LibraryRow } from '../../kinetic/library-model.ts';
import { groupLibraryRows } from '../../kinetic/library-groups.ts';
import { MemoPartTile } from './part-tile-memo.ts';
import { keepPartHeightsEqual } from '../../kinetic/equal-part-heights.ts';
import { libraryCopy } from './library-copy.ts';

type Props = {
  rows: LibraryRow[];
  visibleKinds: ReadonlySet<Kind>;
  compact: boolean;
  grouped?: boolean;
  revealKey?: string;
  selected: Kind | null;
  favorites: readonly Kind[];
  canEdit: boolean;
  onSelect: (kind: Kind) => void;
  onFavorite: (kind: Kind) => void;
};

function TileGrid({ rows, visibleKinds, compact, selected, favorites, canEdit, onSelect, onFavorite }: Props) {
  return (
    <div class={compact ? 'parts mission-parts' + (visibleKinds.size === 1 ? ' mission-parts-single' : '') : 'parts'}>
      {rows.map((row) => (
        <MemoPartTile
          key={row.kind}
          row={row}
          compact={compact}
          selected={selected === row.kind}
          favorite={favorites.includes(row.kind)}
          visible={visibleKinds.has(row.kind)}
          canEdit={canEdit}
          onSelect={onSelect}
          onFavorite={onFavorite}
        />
      ))}
    </div>
  );
}

function setGroups(root: HTMLDivElement | null, open: boolean) {
  for (const group of root?.querySelectorAll<HTMLDetailsElement>('details.library-category:not([hidden])') ?? [])
    group.open = open;
}

export function LibraryTiles(props: Props) {
  const root = useRef<HTMLDivElement>(null);
  const { grouped, revealKey, rows, visibleKinds } = props;
  useLayoutEffect(() => {
    if (grouped && revealKey) setGroups(root.current, true);
  }, [grouped, revealKey]);
  useLayoutEffect(() => (grouped && root.current ? keepPartHeightsEqual(root.current) : undefined), [grouped]);
  if (!grouped) return <TileGrid {...props} />;
  const t = libraryCopy();
  return (
    <div class="library-accordion" ref={root}>
      <div class="library-accordion-actions" hidden={visibleKinds.size === 0} lang={t.lang}>
        <button type="button" onClick={() => setGroups(root.current, true)}>
          {t.expandAll}
        </button>
        <button type="button" onClick={() => setGroups(root.current, false)}>
          {t.collapseAll}
        </button>
      </div>
      {groupLibraryRows(rows).map((group) => {
        const count = group.rows.filter((row) => visibleKinds.has(row.kind)).length;
        return (
          <details key={group.family} class="library-category" data-family={group.family} open hidden={count === 0}>
            <summary>
              {group.label} <span class="library-category-count">{count}</span>
            </summary>
            <div class="library-category-body">
              <TileGrid {...props} rows={group.rows} />
            </div>
          </details>
        );
      })}
    </div>
  );
}
