import { CorrectionBakeAction } from './CorrectionBakeAction';
import type { CorrectionCopy } from './color-correction-copy-en';
import type { CorrectionOpenOptions, ColorCorrectionPanelSession } from './color-correction-panel-types';

type Props = {
  copy: CorrectionCopy;
  session: ColorCorrectionPanelSession;
  disabled: boolean;
  dirty: boolean;
  onOpen: (options: CorrectionOpenOptions) => void;
  onRemove: () => void;
  onBake: () => void;
  onReorder: (direction: -1 | 1) => void;
};

export function CorrectionStackActions({ copy, session, disabled, dirty, onOpen, onRemove, onReorder, onBake }: Props) {
  if (!session.count) return null;
  const inactive = disabled || dirty;
  const existing = session.index < session.count;
  return (
    <section aria-label={copy.adjustments} style={{ marginBlock: 12 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        {session.count > 0 && (
          <label>
            {copy.adjustments}{' '}
            <select
              aria-label={copy.adjustments}
              value={session.index}
              disabled={inactive}
              onChange={(event) => onOpen({ index: Number(event.target.value) })}
            >
              {Array.from({ length: session.count }, (_, index) => (
                <option key={index} value={index}>
                  {copy.adjustment} {index + 1}
                </option>
              ))}
              {!existing && <option value={session.count}>{copy.addAdjustment}</option>}
            </select>
          </label>
        )}
        <button type="button" disabled={inactive || session.count >= 8} onClick={() => onOpen({ mode: 'append' })}>
          {copy.addAdjustment}
        </button>
        <button
          type="button"
          disabled={inactive || !session.count || session.count >= 8}
          onClick={() => onOpen({ mode: 'duplicate', index: existing ? session.index : session.count - 1 })}
        >
          {copy.duplicateAdjustment}
        </button>
        <button type="button" disabled={inactive || !existing || session.index === 0} onClick={() => onReorder(-1)}>
          {copy.moveUp}
        </button>
        <button
          type="button"
          disabled={inactive || !existing || session.index === session.count - 1}
          onClick={() => onReorder(1)}
        >
          {copy.moveDown}
        </button>
        <button type="button" disabled={inactive || !existing} onClick={onRemove}>
          {copy.removeAdjustment}
        </button>
        <CorrectionBakeAction session={session} copy={copy} disabled={inactive} busy={disabled} onBake={onBake} />
      </div>
      {dirty && (
        <p role="status" className="guide">
          {copy.saveDraftFirst}
        </p>
      )}
    </section>
  );
}
