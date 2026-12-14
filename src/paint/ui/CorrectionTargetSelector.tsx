import { correctionCopy } from './color-correction-copy';
import { correctionTargetCopy } from './color-correction-target-copy';
import type { CorrectionTarget } from './color-correction-panel-types';

export function CorrectionTargetSelector({
  locale,
  target,
  disabled,
  onChange,
}: {
  locale: string;
  target: CorrectionTarget;
  disabled: boolean;
  onChange: (value: CorrectionTarget) => void;
}) {
  const copy = correctionCopy(locale);
  const labels = correctionTargetCopy(locale);
  return (
    <label style={{ display: 'grid', gap: 4 }}>
      {copy.target}
      <select
        id="colorCorrectionTarget"
        value={target}
        disabled={disabled}
        onChange={(event) => onChange(event.currentTarget.value === 'composition' ? 'composition' : 'layer')}
        style={{ width: '100%', minWidth: 0, minHeight: 44 }}
      >
        <option value="layer">{labels.layer}</option>
        <option value="composition">{labels.composition}</option>
      </select>
    </label>
  );
}
