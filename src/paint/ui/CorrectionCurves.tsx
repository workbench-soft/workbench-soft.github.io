import { useState } from 'react';
import { curveChannels, type CurveChannel, type CurvePoint } from '../engine/color-correction-advanced-types';
import type { AdvancedCorrectionSettings } from '../engine/color-correction-advanced-types';
import { defaultAdvancedControls } from '../engine/color-correction-recipe';
import type { CorrectionCopy } from './color-correction-copy';
import type { CorrectionEdit } from './color-correction-panel-types';
import { CorrectionGroup } from './CorrectionGroup';
import { CorrectionCurvePoints } from './CorrectionCurvePoints';
import { insertCurvePoint } from './color-correction-curve-edit';

export function CorrectionCurves({
  settings,
  edit,
  copy,
}: {
  settings: AdvancedCorrectionSettings;
  edit: CorrectionEdit;
  copy: CorrectionCopy;
}) {
  const [channel, setChannel] = useState<CurveChannel>('master');
  const points = settings.advanced.curves[channel];
  const commit = (next: CurvePoint[]) =>
    edit({ ...settings, advanced: { ...settings.advanced, curves: { ...settings.advanced.curves, [channel]: next } } });
  return (
    <CorrectionGroup
      label={copy.curves}
      copy={copy}
      reset={() => edit({ ...settings, advanced: { ...settings.advanced, curves: defaultAdvancedControls().curves } })}
    >
      <label>
        {copy.channel}
        <select value={channel} onChange={(event) => setChannel(event.currentTarget.value as CurveChannel)}>
          {curveChannels.map((item) => (
            <option key={item} value={item}>
              {copy[item]}
            </option>
          ))}
        </select>
      </label>
      <svg
        viewBox="0 0 100 100"
        aria-hidden="true"
        style={{ width: '100%', maxHeight: 180, background: '#171717', borderRadius: 4 }}
      >
        <path d="M0 100 L100 0" stroke="#777" strokeWidth="0.7" strokeDasharray="2 2" />
        <polyline
          points={points.map((point) => point.x * 100 + ',' + (1 - point.y) * 100).join(' ')}
          fill="none"
          stroke="#f2cc72"
          strokeWidth="1.5"
        />
        {points.map((point, index) => (
          <circle key={index} cx={point.x * 100} cy={(1 - point.y) * 100} r="2" fill="#f2cc72" />
        ))}
      </svg>
      <CorrectionCurvePoints points={points} copy={copy} commit={commit} />
      <button type="button" disabled={points.length >= 32} onClick={() => commit(insertCurvePoint(points))}>
        {copy.addPoint}
      </button>
    </CorrectionGroup>
  );
}
