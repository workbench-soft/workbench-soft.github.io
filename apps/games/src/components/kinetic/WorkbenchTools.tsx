import type { ToolbarModel, ViewAction } from '../../kinetic/toolbar-model.ts';
import type { RenderQuality } from '../../kinetic/scene-quality.ts';

type Props = { model: ToolbarModel; onAction: (action: ViewAction) => void };
const menuActions: [ViewAction, string][] = [
  ['select', 'Select and move'],
  ['pan', 'Pan canvas'],
  ['orbit', 'Toggle 3D orbit view'],
  ['zoom-out', 'Zoom out'],
  ['zoom-reset', 'Fit view'],
  ['zoom-in', 'Zoom in'],
];

const qualityOptions: [RenderQuality, string][] = [
  ['auto', 'Auto (recommended)'],
  ['low', 'Low (battery saving)'],
  ['medium', 'Medium (balanced)'],
  ['high', 'High (sharpest details)'],
];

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
        aria-label={`More view controls. 3D graphics quality: ${model.quality}`}
        title="More view controls"
        value=""
        onChange={(event) => {
          const action = event.currentTarget.value;
          event.currentTarget.value = '';
          if (
            menuActions.some(([value]) => value === action) ||
            action === 'fit-selection' ||
            action === 'reset-view' ||
            qualityOptions.some(([quality]) => action === `quality-${quality}`)
          )
            onAction(action as ViewAction);
        }}
      >
        <option value="" disabled>
          ⋯
        </option>
        <option value="fit-selection" disabled={!model.canFitSelection}>
          Fit selection
        </option>
        <optgroup label="View and editing">
          {menuActions.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </optgroup>
        <optgroup label={`3D graphics quality: ${model.quality}`}>
          {qualityOptions.map(([quality, label]) => (
            <option key={quality} value={`quality-${quality}`}>
              {quality === model.quality ? `Current: ${label}` : label}
            </option>
          ))}
        </optgroup>
        <option value="reset-view">Reset view</option>
      </select>
    </>
  );
}
