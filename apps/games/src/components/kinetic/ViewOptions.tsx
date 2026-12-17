import type { ToolbarModel, ViewAction } from '../../kinetic/toolbar-model.ts';
import { isOrbitStep, type OrbitStep } from '../../kinetic/orbit-step.ts';
import type { viewControlsCopy } from '../../kinetic/view-controls-copy.ts';

type Props = {
  model: ToolbarModel;
  onAction: (action: ViewAction) => void;
  copy: ReturnType<typeof viewControlsCopy>;
};

export function ViewOptions({ model, onAction, copy }: Props) {
  const menuActions: [ViewAction, string][] = [
    ['select', copy.select],
    ['pan', copy.pan],
    ['orbit', copy.orbit],
    ['zoom-out', copy.zoomOut],
    ['zoom-reset', copy.fitMenu],
    ['zoom-in', copy.zoomIn],
  ];
  const orbitActions: [OrbitStep, string][] = [
    ['orbit-left', copy.orbitLeft],
    ['orbit-right', copy.orbitRight],
    ['orbit-up', copy.orbitUp],
    ['orbit-down', copy.orbitDown],
  ];
  const qualityLabel = `${copy.quality}: ${copy.qualityName(model.quality)}`;
  return (
    <select
      id="view-options"
      class="view-options"
      lang={copy.lang}
      aria-label={`${copy.more}. ${qualityLabel}`}
      title={copy.more}
      value=""
      onChange={(event) => {
        const action = event.currentTarget.value;
        event.currentTarget.value = '';
        if (
          menuActions.some(([value]) => value === action) ||
          (model.orbit && (isOrbitStep(action) || action === 'reset-orientation')) ||
          action === 'fit-selection' ||
          action === 'reset-view' ||
          copy.options.some(([quality]) => action === `quality-${quality}`)
        )
          onAction(action as ViewAction);
      }}
    >
      <option value="" disabled>
        ⋯
      </option>
      <option value="fit-selection" disabled={!model.canFitSelection}>
        {copy.fitSelection}
      </option>
      <optgroup label={copy.editing}>
        {menuActions.map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </optgroup>
      {model.orbit && (
        <optgroup label={copy.orbitDirections}>
          {orbitActions.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
          <option value="reset-orientation">{copy.resetOrientation}</option>
        </optgroup>
      )}
      <optgroup label={qualityLabel}>
        {copy.options.map(([quality, label]) => (
          <option key={quality} value={`quality-${quality}`}>
            {quality === model.quality ? `${copy.current}: ${label}` : label}
          </option>
        ))}
      </optgroup>
      <option value="reset-view">{copy.reset}</option>
    </select>
  );
}
