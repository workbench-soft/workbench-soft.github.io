import type { CurvePoint } from '../engine/color-correction-advanced-types';
import type { CorrectionCopy } from './color-correction-copy';
import { editCurvePoint } from './color-correction-curve-edit';

export function CorrectionCurvePoints({
  points,
  copy,
  commit,
}: {
  points: readonly CurvePoint[];
  copy: CorrectionCopy;
  commit: (points: CurvePoint[]) => void;
}) {
  return (
    <div style={{ display: 'grid', gap: 6 }}>
      {points.map((point, index) => {
        const edge = index === 0 || index === points.length - 1;
        return (
          <fieldset key={index} style={{ minWidth: 0 }}>
            <legend>
              {copy.point} {index + 1}
            </legend>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {(['x', 'y'] as const).map((key) => (
                <label key={key} style={{ flex: 1, minWidth: '5rem' }}>
                  {key === 'x' ? copy.input : copy.output}
                  <input
                    type="number"
                    aria-label={copy.point + ' ' + (index + 1) + ' ' + (key === 'x' ? copy.input : copy.output)}
                    min={0}
                    max={1}
                    step="any"
                    value={point[key]}
                    readOnly={edge && key === 'x'}
                    onChange={(event) => commit(editCurvePoint(points, index, key, event.currentTarget.valueAsNumber))}
                    style={{ width: '100%' }}
                  />
                </label>
              ))}
              {!edge && (
                <button
                  type="button"
                  aria-label={copy.removePoint + ' ' + (index + 1)}
                  onClick={() => commit(points.filter((_, i) => i !== index))}
                >
                  {copy.removePoint}
                </button>
              )}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}
