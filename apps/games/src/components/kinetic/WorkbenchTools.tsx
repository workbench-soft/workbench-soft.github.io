import type { ToolbarModel, ViewAction } from '../../kinetic/toolbar-model.ts';

type Props = { model: ToolbarModel; onAction: (action: ViewAction) => void };

export function WorkbenchTools({ model, onAction }: Props) {
  return (
    <>
      <button
        id="select"
        aria-label="Select and move"
        title="Select (V)"
        aria-pressed={model.select}
        onClick={() => onAction('select')}
      >
        ↖
      </button>
      <button id="pan" aria-label="Pan canvas" title="Pan (H)" aria-pressed={model.pan} onClick={() => onAction('pan')}>
        ✥
      </button>
      <button
        id="orbit"
        aria-pressed={model.orbit}
        aria-label="Toggle 3D orbit view"
        title="3D — drag to orbit"
        onClick={() => onAction('orbit')}
      >
        3D
      </button>
      <button id="zoom-out" aria-label="Zoom out" onClick={() => onAction('zoom-out')}>
        −
      </button>
      <button id="zoom-reset" aria-label="Fit view" onClick={() => onAction('zoom-reset')}>
        Fit
      </button>
      <button id="zoom-in" aria-label="Zoom in" onClick={() => onAction('zoom-in')}>
        +
      </button>
      <select
        id="view-options"
        class="view-options"
        aria-label="More view controls"
        title="More view controls"
        value=""
        onChange={(event) => {
          const action = event.currentTarget.value;
          event.currentTarget.value = '';
          if (action === 'fit-selection' || action === 'reset-view') onAction(action);
        }}
      >
        <option value="" disabled>
          ⋯
        </option>
        <option value="fit-selection" disabled={!model.canFitSelection}>
          Fit selection
        </option>
        <option value="reset-view">Reset view</option>
      </select>
    </>
  );
}
