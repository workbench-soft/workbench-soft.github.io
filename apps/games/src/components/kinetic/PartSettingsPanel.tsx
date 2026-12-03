import { useState } from 'preact/hooks';
import { instanceParameters } from '../../shared/machine-instance-parameters.ts';

type Props = {
  kind: 'manualSwitch' | 'adjustableTimer';
  initial: number;
  enabled: boolean;
  onApply: (value: number) => string;
};

export function PartSettingsPanel({ kind, initial, enabled, onApply }: Props) {
  const [value, setValue] = useState(String(initial));
  const [status, setStatus] = useState('');
  const parameter = instanceParameters(kind)[0];
  const manual = parameter.kind === 'boolean';
  return (
    <form
      class="precise-panel"
      onSubmit={(event) => {
        event.preventDefault();
        if (enabled && value.trim()) setStatus(onApply(Number(value)));
      }}
    >
      <div class="precise-field">
        <label htmlFor="part-setting">{parameter.label}</label>
        {manual ? (
          <select
            id="part-setting"
            value={value}
            disabled={!enabled}
            onChange={(event) => setValue(event.currentTarget.value)}
          >
            <option value="0">OFF</option>
            <option value="1">ON</option>
          </select>
        ) : (
          <input
            id="part-setting"
            type="number"
            min={parameter.kind === 'integer' ? parameter.min : undefined}
            max={parameter.kind === 'integer' ? parameter.max : undefined}
            step={1}
            required
            value={value}
            disabled={!enabled}
            onInput={(event) => setValue(event.currentTarget.value)}
          />
        )}
      </div>
      {!manual && value.trim() && Number.isFinite(Number(value)) ? (
        <output>{Math.round((Number(value) / 60) * 1000) / 1000} s</output>
      ) : null}
      <button type="submit" disabled={!enabled || value === String(initial)}>
        Apply setting
      </button>
      <output>{status}</output>
    </form>
  );
}
