import type { HslAdjustment } from '../engine/color-correction-advanced-types';
import { CorrectionField } from './CorrectionField';
import type { CorrectionCopy } from './color-correction-copy';

export function CorrectionHslControls({
  value,
  wheel,
  label,
  copy,
  commit,
}: {
  value: HslAdjustment;
  wheel: boolean;
  label: string;
  copy: CorrectionCopy;
  commit: (next: HslAdjustment) => void;
}) {
  const fields = [
    ['hue', wheel ? 0 : -180, wheel ? 360 : 180],
    ['saturation', wheel ? 0 : -100, 100],
    ['luminance', -100, 100],
  ] as const;
  return (
    <>
      {fields.map(([key, min, max]) => (
        <CorrectionField
          key={key}
          label={label + ' — ' + copy[key]}
          value={value[key]}
          copy={copy}
          min={min}
          max={max}
          step={1}
          onChange={(next) => commit({ ...value, [key]: next })}
          onReset={() => commit({ ...value, [key]: 0 })}
        />
      ))}
    </>
  );
}
