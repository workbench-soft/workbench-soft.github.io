import { useId, useRef, useState } from 'react';
import { correctionBakeCopy } from './color-correction-bake-copy';
import type { ColorCorrectionPanelSession } from './color-correction-panel-types';
import type { CorrectionCopy } from './color-correction-copy';

export function CorrectionBakeAction({
  session,
  copy,
  disabled,
  busy,
  onBake,
}: {
  session: ColorCorrectionPanelSession;
  copy: CorrectionCopy;
  disabled: boolean;
  busy: boolean;
  onBake: () => void;
}) {
  const labels = correctionBakeCopy(session.locale);
  const [confirming, setConfirming] = useState(false);
  const detail = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  if (!session.count) return null;
  const composition = session.targetKind === 'composition';
  return (
    <>
      <button
        ref={trigger}
        type="button"
        disabled={disabled || !session.bake}
        aria-expanded={confirming}
        aria-controls={confirming ? detail : undefined}
        aria-describedby={!session.bake && composition ? detail : undefined}
        onClick={() => setConfirming((value) => !value)}
      >
        {labels.bake}
      </button>
      {!session.bake && composition && (
        <p id={detail} className="guide">
          {labels.blocked}
        </p>
      )}
      {confirming && (
        <div id={detail} role="group" aria-label={labels.bake} style={{ display: 'grid', gap: 8, flexBasis: '100%' }}>
          <p className="guide">{composition ? labels.composition : labels.layer}</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setConfirming(false);
                trigger.current?.focus();
              }}
            >
              {copy.cancel}
            </button>
            <button type="button" disabled={disabled || !session.bake} onClick={onBake}>
              {labels.confirm}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
