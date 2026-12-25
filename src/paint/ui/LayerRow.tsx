import { Eye, EyeOff, Lock, LockOpen } from 'lucide-react';
import { memo } from 'react';
import { LayerThumbnail } from './LayerThumbnail';
import type { LayerDrag } from './layer-drag';
import type { LayerActions, LayerRowState } from './layer-types';
import { fill, uiText } from './ui-text';

type Props = { row: LayerRowState; actions: LayerActions; drag: LayerDrag };

export const LayerRow = memo(function LayerRow({ row, actions, drag }: Props) {
  const { id, name, visible, locked, canvas, active, version } = row;
  const Visibility = visible ? Eye : EyeOff;
  const LockIcon = locked ? Lock : LockOpen;
  const { layer } = uiText();
  return (
    <div
      className="layer-row"
      role="listitem"
      data-layer-id={id}
      data-active={String(active)}
      draggable={row.editable !== false}
      onDragStart={(event) => drag.start(id, event)}
      onDragOver={(event) => drag.over(id, event)}
      onDragLeave={drag.leave}
      onDragEnd={drag.end}
      onDrop={(event) => drag.drop(id, event)}
    >
      <button
        type="button"
        aria-label={fill(layer.visibility, name)}
        title={fill(layer.visibility, name)}
        aria-pressed={visible}
        disabled={row.editable === false}
        onClick={() => actions.toggle(id, 'visible')}
      >
        <Visibility aria-hidden="true" />
      </button>
      <button
        className="layer-select"
        type="button"
        aria-label={fill(layer.select, name)}
        title={fill(layer.select, name)}
        aria-pressed={active}
        onClick={() => actions.select(id)}
        onDoubleClick={() => actions.rename(id)}
      >
        <LayerThumbnail source={canvas} version={version} />
        <span>{name}</span>
      </button>
      <button
        type="button"
        aria-label={fill(layer.lock, name)}
        title={fill(layer.lock, name)}
        aria-pressed={locked}
        disabled={row.editable === false}
        onClick={() => actions.toggle(id, 'locked')}
      >
        <LockIcon aria-hidden="true" />
      </button>
    </div>
  );
});
