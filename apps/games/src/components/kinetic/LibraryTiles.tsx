import type { Kind } from '../../shared/machine.ts';
import type { LibraryRow } from '../../kinetic/library-model.ts';
import { PartTile } from './PartTile.tsx';

type Props = {
  rows: LibraryRow[];
  visibleKinds: ReadonlySet<Kind>;
  compact: boolean;
  selected: Kind | null;
  favorites: readonly Kind[];
  canEdit: boolean;
  onSelect: (kind: Kind) => void;
  onFavorite: (kind: Kind) => void;
};

export function LibraryTiles({
  rows,
  visibleKinds,
  compact,
  selected,
  favorites,
  canEdit,
  onSelect,
  onFavorite,
}: Props) {
  return (
    <div class={compact ? 'parts mission-parts' + (visibleKinds.size === 1 ? ' mission-parts-single' : '') : 'parts'}>
      {rows.map((row) => (
        <PartTile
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
