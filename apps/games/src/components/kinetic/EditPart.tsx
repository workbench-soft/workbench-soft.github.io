import type { PartActionModel } from '../../kinetic/part-action-model.ts';
import type { PartAction } from './PartActions.tsx';

type Props = { model: PartActionModel; onAction: (action: PartAction) => void };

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
      <button
        id="duplicate"
        disabled={!model.canDuplicate}
        aria-describedby={model.group ? 'group-duplicate-note' : undefined}
        onClick={() => onAction('duplicate')}
      >
        {model.group ? 'Duplicate selection' : 'Duplicate'}
      </button>
      {model.group && (
        <p id="group-duplicate-note" class="group-selection-help">
          {model.duplicateNote}
        </p>
      )}
      <button
        id="delete"
        class="danger"
        disabled={!model.canDelete}
        aria-describedby={model.group ? 'group-delete-note' : undefined}
        onClick={() => onAction('delete')}
      >
        {model.group ? 'Delete selection' : 'Delete part'}
      </button>
      {model.group && (
        <p id="group-delete-note" class="group-selection-help">
          {model.deleteNote}
        </p>
      )}
    </>
  );
}
