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

export function PlacePart({ model, onAction }: Props) {
  return (
    <button id="place-center" disabled={!model.canPlace} onClick={() => onAction('place')}>
      Place selected type at centre
    </button>
  );
}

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
      <div class="field">
        {model.group ? 'Primary position X' : 'Position X'} <output id="pos-x">{model.x}</output>
      </div>
      <div class="field">
        {model.group ? 'Primary position Y' : 'Position Y'} <output id="pos-y">{model.y}</output>
      </div>
      <div class="field">
        {model.group ? 'Primary rotation' : 'Rotation'} <output id="angle">{model.angle}</output>
      </div>
    </>
  );
}

export function EditPart({ model, onAction }: Props) {
  return (
    <>
      <div class="two">
        <button
          id="rotate-left"
          aria-label="Rotate left"
          disabled={!model.canChange}
          onClick={() => onAction('rotate-left')}
        >
          ↶ 15°
        </button>
        <button
          id="rotate-right"
          aria-label="Rotate right"
          disabled={!model.canChange}
          onClick={() => onAction('rotate-right')}
        >
          ↷ 15°
        </button>
      </div>
      <button id="duplicate" disabled={!model.canDuplicate} onClick={() => onAction('duplicate')}>
        Duplicate
      </button>
      <button id="delete" class="danger" disabled={!model.canChange} onClick={() => onAction('delete')}>
        Delete part
      </button>
    </>
  );
}
