import type { PlacementModel } from '../../kinetic/placement-ui.ts';
import { drawnPathCopy } from '../../kinetic/drawn-path-copy.ts';
import { partsPanelCopy } from './parts-panel-copy.ts';

type Props = {
  model: PlacementModel;
  onAngle: (text: string) => void;
  onRotate: (direction: -1 | 1) => void;
  onPlace: () => void;
  onCancel: () => void;
};

export function PlacementPanel({ model, onAngle, onRotate, onPlace, onCancel }: Props) {
  const statusIsError = !!model.error && model.status === model.error;
  const t = partsPanelCopy();
  return (
    <section class="placement-panel" aria-label={t.placeAria} data-preview-state={model.state} lang={t.lang}>
      {model.name && (
        <>
          <h3>{t.preview}</h3>
          <p id="placement-description">
            <strong>{model.name}</strong>
            {!model.drawn && ` · ${model.size} · ${model.angle}`}
          </p>
          {!model.drawn && (
            <>
              <label htmlFor="placement-angle">{t.angle}</label>
              <div class="placement-angle-row">
                <button id="placement-rotate-left" type="button" aria-label={t.rotateLeft} onClick={() => onRotate(-1)}>
                  ↶
                </button>
                <input
                  id="placement-angle"
                  type="text"
                  inputMode="decimal"
                  maxLength={32}
                  value={model.text}
                  aria-invalid={!!model.error}
                  aria-describedby={
                    'placement-angle-help placement-status' +
                    (model.error && !statusIsError ? ' placement-angle-error' : '')
                  }
                  onInput={(event) => onAngle(event.currentTarget.value)}
                />
                <button
                  id="placement-rotate-right"
                  type="button"
                  aria-label={t.rotateRight}
                  onClick={() => onRotate(1)}
                >
                  ↷
                </button>
              </div>
              <p id="placement-angle-help">{t.angleHelp}</p>
              {model.error && !statusIsError && <p id="placement-angle-error">{model.error}</p>}
            </>
          )}
        </>
      )}
      <output id="placement-status" aria-live="off">
        {statusIsError ? (
          <span id="placement-angle-error" role="alert">
            {model.status}
          </span>
        ) : (
          model.status
        )}
      </output>
      <button
        id="place-center"
        type="button"
        aria-describedby={(model.name ? 'placement-description ' : '') + 'placement-status'}
        disabled={!model.canPlace}
        onClick={onPlace}
      >
        {model.finish ? drawnPathCopy().finish : model.suggested ? t.placeRamp : t.placeCentre}
      </button>
      {model.name && (
        <>
          {!model.finish && <p>{model.suggested ? t.confirmSuggested : t.confirmCentre}</p>}
          <button id="placement-cancel" type="button" onClick={onCancel}>
            {t.cancel}
          </button>
        </>
      )}
    </section>
  );
}
