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
    </>
  );
}
