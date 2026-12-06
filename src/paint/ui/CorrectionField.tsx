import { useId } from 'react';
import type { CorrectionCopy } from './color-correction-copy';

type Props = {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  copy: CorrectionCopy;
  onChange: (value: number) => void;
  onReset?: () => void;
  locked?: boolean;
  onLock?: (locked: boolean) => void;
};

export function CorrectionField({ label, value, min, max, step, copy, onChange, onReset, locked, onLock }: Props) {
  const id = useId();
  const update = (next: number) => {
    if (Number.isFinite(next) && next >= min && next <= max) onChange(next);
  };
  return (
    <div style={{ display: 'grid', gap: 4, minWidth: 0, paddingBlock: 4 }}>
      <label htmlFor={id}>{label}</label>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 5.5rem', alignItems: 'center', gap: 8 }}>
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(event) => update(event.currentTarget.valueAsNumber)}
          style={{ width: '100%', minWidth: 0 }}
        />
        <input
          aria-label={label + ' — ' + copy.value}
          type="number"
          min={min}
          max={max}
          step="any"
          value={value}
          onChange={(event) => update(event.currentTarget.valueAsNumber)}
          style={{ width: '100%', minWidth: 0 }}
        />
      </div>
      {(onLock || onReset) && (
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          {onLock && (
            <label style={{ display: 'flex', alignItems: 'center', gap: 4, flex: 1 }}>
              <input
                type="checkbox"
                checked={locked}
                aria-label={copy.locked + ': ' + label}
                onChange={(event) => onLock(event.currentTarget.checked)}
              />
              {copy.locked}
            </label>
          )}
          {onReset && (
            <button type="button" aria-label={copy.resetControl + ': ' + label} onClick={onReset}>
              {copy.resetControl}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
