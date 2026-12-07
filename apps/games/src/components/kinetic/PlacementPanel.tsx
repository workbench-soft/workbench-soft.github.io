import type { PlacementModel } from '../../kinetic/placement-ui.ts';

type Props = {
  model: PlacementModel;
  onAngle: (text: string) => void;
  onRotate: (direction: -1 | 1) => void;
  onPlace: () => void;
  onCancel: () => void;
};

export function PlacementPanel({ model, onAngle, onRotate, onPlace, onCancel }: Props) {
  const statusIsError = !!model.error && model.status === model.error;
  return (
    <section class="placement-panel" aria-label="Place a part" data-preview-state={model.state}>
      {model.name && (
        <>
          <h3>Placement preview</h3>
          <p id="placement-description">
            <strong>{model.name}</strong> · {model.size} · {model.angle}
          </p>
          <label htmlFor="placement-angle">Preview angle (degrees)</label>
          <div class="placement-angle-row">
            <button
              id="placement-rotate-left"
              type="button"
              aria-label="Rotate placement preview 15 degrees counterclockwise"
              onClick={() => onRotate(-1)}
            >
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
              aria-label="Rotate placement preview 15 degrees clockwise"
              onClick={() => onRotate(1)}
            >
              ↷
            </button>
          </div>
          <p id="placement-angle-help">Use a dot or comma for decimals. Angles wrap at 360°.</p>
          {model.error && !statusIsError && <p id="placement-angle-error">{model.error}</p>}
        </>
      )}
      <output id="placement-status" aria-live="polite">
        {statusIsError ? <span id="placement-angle-error">{model.status}</span> : model.status}
      </output>
      <button
        id="place-center"
        type="button"
        aria-describedby={(model.name ? 'placement-description ' : '') + 'placement-status'}
        disabled={!model.canPlace}
        onClick={onPlace}
      >
        {model.suggested ? 'Place ramp below ball' : 'Place selected type at centre'}
      </button>
      {model.name && (
        <>
          <p>
            Click or tap the scene to choose a position. Enter confirms{' '}
            {model.suggested ? 'the suggested position.' : 'the visible scene centre.'}
          </p>
          <button id="placement-cancel" type="button" onClick={onCancel}>
            Cancel placement
          </button>
        </>
      )}
    </section>
  );
}
