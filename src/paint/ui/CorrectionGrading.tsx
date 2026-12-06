import { useState } from 'react';
import {
  gradeZones,
  type AdvancedCorrectionSettings,
  type HslAdjustment,
} from '../engine/color-correction-advanced-types';
import { defaultAdvancedControls } from '../engine/color-correction-recipe';
import type { CorrectionCopy } from './color-correction-copy';
import type { CorrectionEdit } from './color-correction-panel-types';
import { CorrectionGroup } from './CorrectionGroup';
import { CorrectionHslControls } from './CorrectionHslControls';
import { CorrectionField } from './CorrectionField';

export function CorrectionGrading({
  settings,
  edit,
  copy,
}: {
  settings: AdvancedCorrectionSettings;
  edit: CorrectionEdit;
  copy: CorrectionCopy;
}) {
  const [zone, setZone] = useState<(typeof gradeZones)[number]>('midtones');
  const advanced = settings.advanced;
  const commit = (value: HslAdjustment) =>
    edit({ ...settings, advanced: { ...advanced, grading: { ...advanced.grading, [zone]: value } } });
  const reset = () => {
    const { grading, balance, blending } = defaultAdvancedControls();
    edit({ ...settings, advanced: { ...advanced, grading, balance, blending } });
  };
  return (
    <CorrectionGroup label={copy.grading} copy={copy} reset={reset}>
      <label>
        {copy.zone}
        <select value={zone} onChange={(event) => setZone(event.currentTarget.value as typeof zone)}>
          {gradeZones.map((item) => (
            <option key={item} value={item}>
              {copy[item]}
            </option>
          ))}
        </select>
      </label>
      <CorrectionHslControls value={advanced.grading[zone]} wheel label={copy[zone]} copy={copy} commit={commit} />
      {(['balance', 'blending'] as const).map((key) => (
        <CorrectionField
          key={key}
          label={copy[key]}
          copy={copy}
          value={advanced[key]}
          min={key === 'balance' ? -100 : 0}
          max={100}
          step={1}
          onChange={(value) => edit({ ...settings, advanced: { ...advanced, [key]: value } })}
          onReset={() => edit({ ...settings, advanced: { ...advanced, [key]: defaultAdvancedControls()[key] } })}
        />
      ))}
    </CorrectionGroup>
  );
}
