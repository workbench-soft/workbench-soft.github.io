import type { PartActionModel } from '../../kinetic/part-action-model.ts';
import type { PartAction } from './PartActions.tsx';
import { editToolsCopy } from './edit-tools-copy.ts';

type Props = { model: PartActionModel; onAction: (action: PartAction) => void };

export function EditPart({ model, onAction }: Props) {
  const copy = editToolsCopy();
  return (
    <>
      <div class="two">
        <button
          id="rotate-left"
          aria-label={copy.rotateLeft}
          disabled={!model.canChange}
          onClick={() => onAction('rotate-left')}
        >
          <span aria-hidden="true">↶</span> 15°
        </button>
        <button
          id="rotate-right"
          aria-label={copy.rotateRight}
          disabled={!model.canChange}
          onClick={() => onAction('rotate-right')}
        >
          <span aria-hidden="true">↷</span> 15°
        </button>
      </div>
    </>
  );
}
