import type { PartActionModel } from '../../kinetic/part-action-model.ts';

export type PartAction =
  | 'place'
  | 'left'
  | 'right'
  | 'up'
  | 'down'
  | 'rotate-left'
  | 'rotate-right'
  | 'duplicate'
  | 'delete';
type Props = { model: PartActionModel; onAction: (action: PartAction) => void };

export function MovePart({ model, onAction }: Props) {
  return (
    <>
      {model.moveNote && (
        <p id="group-move-status" class="group-selection-help">
          {model.moveNote}
        </p>
      )}
      <fieldset class="nudge" aria-label={model.group ? 'Move selected parts' : 'Move selected part'}>
        <button id="move-left" aria-label="Move left" disabled={!model.canMove} onClick={() => onAction('left')}>
          ←
        </button>
        <button id="move-up" aria-label="Move up" disabled={!model.canMove} onClick={() => onAction('up')}>
          ↑
        </button>
        <button id="move-down" aria-label="Move down" disabled={!model.canMove} onClick={() => onAction('down')}>
          ↓
        </button>
        <button id="move-right" aria-label="Move right" disabled={!model.canMove} onClick={() => onAction('right')}>
          →
        </button>
      </fieldset>
      <dl class="pose-readout" aria-label={model.group ? 'Primary part pose' : 'Selected part pose'}>
        <div>
          <dt>Position X</dt>
          <dd>
            <output id="pos-x">{model.x}</output>
          </dd>
        </div>
        <div>
          <dt>Position Y</dt>
          <dd>
            <output id="pos-y">{model.y}</output>
          </dd>
        </div>
        <div>
          <dt>Rotation</dt>
          <dd>
            <output id="angle">{model.angle}</output>
          </dd>
        </div>
      </dl>
    </>
  );
}
