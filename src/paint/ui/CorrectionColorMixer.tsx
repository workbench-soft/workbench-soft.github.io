import { useState } from 'react';
import {
  colorBands,
  type AdvancedCorrectionSettings,
  type HslAdjustment,
} from '../engine/color-correction-advanced-types';
import { defaultAdvancedControls } from '../engine/color-correction-recipe';
import type { CorrectionCopy } from './color-correction-copy';
import type { CorrectionEdit } from './color-correction-panel-types';
import { CorrectionGroup } from './CorrectionGroup';
import { CorrectionHslControls } from './CorrectionHslControls';

export function CorrectionColorMixer({
  settings,
  edit,
  copy,
}: {
  settings: AdvancedCorrectionSettings;
  edit: CorrectionEdit;
  copy: CorrectionCopy;
}) {
  const [band, setBand] = useState<(typeof colorBands)[number]>('red');
  const commit = (value: HslAdjustment) =>
    edit({ ...settings, advanced: { ...settings.advanced, mixer: { ...settings.advanced.mixer, [band]: value } } });
  return (
    <CorrectionGroup
      label={copy.mixer}
      copy={copy}
      reset={() => edit({ ...settings, advanced: { ...settings.advanced, mixer: defaultAdvancedControls().mixer } })}
    >
      <label>
        {copy.band}
        <select value={band} onChange={(event) => setBand(event.currentTarget.value as typeof band)}>
          {colorBands.map((item) => (
            <option key={item} value={item}>
              {copy[item]}
            </option>
          ))}
        </select>
      </label>
      <CorrectionHslControls
        value={settings.advanced.mixer[band]}
        wheel={false}
        label={copy[band]}
        copy={copy}
        commit={commit}
      />
    </CorrectionGroup>
  );
}
