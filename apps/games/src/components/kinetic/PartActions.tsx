import type { PartActionModel } from '../../kinetic/part-action-model.ts';
import { partsPanelCopy } from './parts-panel-copy.ts';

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
  const t = partsPanelCopy();
  return (
    <>
      {model.moveNote && (
        <p id="group-move-status" class="group-selection-help">
          {model.moveNote}
        </p>
      )}
      <fieldset class="nudge" aria-label={model.group ? t.moveParts : t.movePart}>
        <button id="move-left" aria-label={t.left} disabled={!model.canMove} onClick={() => onAction('left')}>
          ←
        </button>
        <button id="move-up" aria-label={t.up} disabled={!model.canMove} onClick={() => onAction('up')}>
          ↑
        </button>
        <button id="move-down" aria-label={t.down} disabled={!model.canMove} onClick={() => onAction('down')}>
          ↓
        </button>
        <button id="move-right" aria-label={t.right} disabled={!model.canMove} onClick={() => onAction('right')}>
          →
        </button>
      </fieldset>
      <dl class="pose-readout" lang={t.lang} aria-label={model.group ? t.primaryPose : t.pose}>
        <div>
          <dt>{t.posX}</dt>
          <dd>
            <output id="pos-x" aria-live="off">
              {model.x}
            </output>
          </dd>
        </div>
        <div>
          <dt>{t.posY}</dt>
          <dd>
            <output id="pos-y" aria-live="off">
              {model.y}
            </output>
          </dd>
        </div>
        <div>
          <dt>{t.rotation}</dt>
          <dd>
            <output id="angle" aria-live="off">
              {model.angle}
            </output>
          </dd>
        </div>
      </dl>
    </>
  );
}
