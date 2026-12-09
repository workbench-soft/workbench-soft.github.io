import type { Kind } from '../../shared/machine.ts';
import { partName } from '../../kinetic/part-name.ts';
import type { LibraryRow } from '../../kinetic/library-model.ts';
import { PartIcon } from './PartIcon.tsx';
import { beginPartDrag } from '../../kinetic/library-drop.ts';
import { closeCompactPanels, focusWorkbench } from '../../kinetic/panel-ui.ts';
import { libraryMetadata } from '../../kinetic/library-metadata.ts';
import { PartLibraryInfo } from './PartLibraryInfo.tsx';

type Props = {
  row: LibraryRow;
  compact?: boolean;
  selected: boolean;
  favorite: boolean;
  visible: boolean;
  canEdit: boolean;
  onSelect: (kind: Kind) => void;
  onFavorite: (kind: Kind) => void;
};

export function PartTile({ row, selected, favorite, visible, canEdit, onSelect, onFavorite, compact }: Props) {
  const { kind, available, allowed, label } = row;
  const name = partName(kind);
  const { purpose, dimensions } = libraryMetadata(kind);
  return (
    <div class="part-tile" hidden={!visible}>
      <button
        class="part"
        data-kind={kind}
        aria-pressed={selected}
        aria-describedby={'part-purpose-' + kind + ' part-material-' + kind}
        title={purpose}
        hidden={!visible}
        disabled={!canEdit || !allowed || available === 0}
        draggable={canEdit && allowed && available > 0 && visible}
        onDragStart={(event) => {
          if (!canEdit || !allowed || !available || !visible || !beginPartDrag(event.dataTransfer, kind)) {
            event.preventDefault();
            return;
          }
          onSelect(kind);
        }}
        onClick={(event) => {
          if (!canEdit || !allowed || !available || !visible) return;
          onSelect(kind);
          closeCompactPanels(true);
          if (event.detail === 0) focusWorkbench();
        }}
      >
        <PartIcon kind={kind} />
        <span>{name}</span>
        <small data-stock>{label}</small>
        <small class="part-size" id={'part-size-' + kind}>
          {dimensions}
        </small>
      </button>
      <PartLibraryInfo kind={kind} favorite={favorite} onFavorite={onFavorite} compact={compact} />
    </div>
  );
}
