import type { PartActionModel } from '../../kinetic/part-action-model.ts';
import type { PartAction } from './PartActions.tsx';

type Props = { model: PartActionModel; onAction: (action: PartAction) => void };

export function EditPart({ model, onAction }: Props) {
  return (
    <>
      <div class="two">
        <button
          id="rotate-left"
          aria-label="Rotate left 15°"
          disabled={!model.canChange}
          onClick={() => onAction('rotate-left')}
        >
          <span aria-hidden="true">↶</span> 15°
        </button>
        <button
          id="rotate-right"
          aria-label="Rotate right 15°"
          disabled={!model.canChange}
          onClick={() => onAction('rotate-right')}
        >
          <span aria-hidden="true">↷</span> 15°
        </button>
      </div>
    </>
  );
}
