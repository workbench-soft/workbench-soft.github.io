import type { AdvancedCorrectionSettings, Levels } from '../engine/color-correction-advanced-types';
import { defaultAdvancedControls } from '../engine/color-correction-recipe';
import type { CorrectionCopy } from './color-correction-copy';
import type { CorrectionEdit } from './color-correction-panel-types';
import { CorrectionField } from './CorrectionField';
import { CorrectionGroup } from './CorrectionGroup';

export function CorrectionLevels({
  settings,
  edit,
  copy,
}: {
  settings: AdvancedCorrectionSettings;
  edit: CorrectionEdit;
  copy: CorrectionCopy;
}) {
  const { levels } = settings.advanced;
  const defaults = defaultAdvancedControls().levels;
  const commit = (next: Levels) => edit({ ...settings, advanced: { ...settings.advanced, levels: next } });
  const set = (key: keyof Levels, value: number) => {
    const next = { ...levels, [key]: value };
    if (next.inputBlack < next.inputWhite && next.outputBlack <= next.outputWhite) commit(next);
  };
  const fields = [
    ['inputBlack', 0, Math.max(0, levels.inputWhite - 0.001), 0.001],
    ['inputWhite', Math.min(1, levels.inputBlack + 0.001), 1, 0.001],
    ['gamma', 0.1, 10, 0.01],
    ['outputBlack', 0, levels.outputWhite, 0.001],
    ['outputWhite', levels.outputBlack, 1, 0.001],
  ] as const;
  return (
    <CorrectionGroup label={copy.levels} copy={copy} reset={() => commit(defaults)}>
      {fields.map(([key, min, max, step]) => (
        <CorrectionField
          key={key}
          label={copy[key]}
          copy={copy}
          value={levels[key]}
          min={Math.min(min, levels[key])}
          max={Math.max(max, levels[key])}
          step={step}
          onChange={(value) => set(key, value)}
          onReset={() => set(key, defaults[key])}
        />
      ))}
    </CorrectionGroup>
  );
}
