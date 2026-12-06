import { useState } from 'react';
import type { ColorScopeInput } from '../engine/color-correction-scope-types';
import { sampleWhiteBalance, type WhiteBalanceResult } from '../engine/color-correction-white-balance';
import type { AdvancedCorrectionSettings } from '../engine/color-correction-advanced-types';
import type { CorrectionCopy } from './color-correction-copy';
import type { ScopeCopy } from './color-correction-scope-copy';
import { CorrectionNumericInput } from './CorrectionNumericInput';
import { CorrectionPickerImage } from './CorrectionPickerImage';
import type { PickerPoint } from './color-correction-picker-point';

type Props = {
  source: ColorScopeInput;
  settings: AdvancedCorrectionSettings;
  copy: CorrectionCopy;
  labels: ScopeCopy;
  apply: (temperature: number, tint: number) => void;
};

function Picker({ source, settings, copy, labels, apply }: Props) {
  const [point, setPoint] = useState({ x: Math.floor(source.width / 2), y: Math.floor(source.height / 2) });
  const [result, setResult] = useState<WhiteBalanceResult>();
  function sample(next: PickerPoint | null) {
    if (!next) {
      setResult({ ok: false, reason: 'outside' });
      return;
    }
    setPoint(next);
    const proposal = sampleWhiteBalance(source, settings, next.x, next.y);
    setResult(proposal);
    if (proposal.ok) apply(proposal.temperature, proposal.tint);
  }
  return (
    <div style={{ display: 'grid', gap: 8, paddingTop: 8 }}>
      <p className="guide">{labels.pickerHelp}</p>
      <CorrectionPickerImage source={source} point={point} label={labels.pickImage} sample={sample} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
        {(['x', 'y'] as const).map((axis) => {
          const name = axis.toUpperCase() + ' (px)';
          return (
            <label key={axis}>
              {name}
              <CorrectionNumericInput
                label={name}
                min={0}
                max={(axis === 'x' ? source.width : source.height) - 1}
                value={point[axis]}
                onChange={(value) => {
                  if (Number.isInteger(value)) {
                    setPoint((previous) => ({ ...previous, [axis]: value }));
                    setResult(undefined);
                  }
                }}
              />
            </label>
          );
        })}
      </div>
      <button type="button" onClick={() => sample(point)}>
        {labels.pick}
      </button>
      {result && (
        <p role="status">
          {result.ok
            ? labels.sampleOk +
              ': ' +
              copy.temperature +
              ' ' +
              result.temperature +
              ' · ' +
              copy.tint +
              ' ' +
              result.tint
            : labels[result.reason === 'non-neutral' ? 'nonNeutral' : result.reason]}
        </p>
      )}
    </div>
  );
}

export function CorrectionWhiteBalance(props: Props) {
  const [open, setOpen] = useState(false);
  return (
    <details
      onToggle={(event) => setOpen(event.currentTarget.open)}
      style={{ border: '1px solid var(--rule)', borderRadius: 8, padding: 10 }}
    >
      <summary style={{ fontWeight: 600, cursor: 'pointer' }}>{props.labels.picker}</summary>
      {open && <Picker {...props} />}
    </details>
  );
}
