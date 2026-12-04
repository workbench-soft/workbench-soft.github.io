import { PARTS, type Kind } from '../../shared/machine.ts';
import type { LibraryRow } from '../../kinetic/library-model.ts';
import { PartIcon } from './PartIcon.tsx';
import { beginPartDrag } from '../../kinetic/library-drop.ts';
import { closeCompactPanels } from '../../kinetic/panel-ui.ts';

type Props = {
  row: LibraryRow;
  selected: boolean;
  favorite: boolean;
  visible: boolean;
  canEdit: boolean;
  onSelect: (kind: Kind) => void;
  onFavorite: (kind: Kind) => void;
};

export function PartTile({ row, selected, favorite, visible, canEdit, onSelect, onFavorite }: Props) {
  const { kind, available, label } = row;
  const name = PARTS[kind].name;
  return (
    <div class="part-tile" hidden={!visible}>
      <button
        class="part"
        data-kind={kind}
        aria-pressed={selected}
        aria-label={name + ', ' + label}
        title={PARTS[kind].detail ?? name}
        hidden={!visible}
        disabled={!canEdit || available === 0}
        draggable={canEdit && available > 0 && visible}
        onDragStart={(event) => {
          if (!canEdit || !available || !visible || !beginPartDrag(event.dataTransfer, kind)) {
            event.preventDefault();
            return;
          }
          onSelect(kind);
        }}
        onClick={() => {
          onSelect(kind);
          closeCompactPanels(true);
        }}
      >
        <PartIcon kind={kind} />
        <span>{name}</span>
        <small data-stock>{label}</small>
      </button>
      <button
        class="part-favorite"
        type="button"
        aria-label={'Favorite ' + name}
        aria-pressed={favorite}
        onClick={() => onFavorite(kind)}
      >
        {favorite ? '★' : '☆'}
      </button>
    </div>
  );
}
