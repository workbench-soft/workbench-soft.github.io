import { useState } from 'preact/hooks';
import type { InstanceParameter } from '../../shared/machine-instance-parameters.ts';

type Props = {
  parameter: InstanceParameter;
  fieldId?: string;
  initial: number;
  enabled: boolean;
  live?: boolean;
  onApply: (value: number) => string;
};

export function PartSettingsPanel({ parameter, fieldId = 'part-setting', initial, enabled, live, onApply }: Props) {
  const [value, setValue] = useState(String(initial));
  const [status, setStatus] = useState('');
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
        <label htmlFor={fieldId}>{live ? 'Live switch state' : parameter.label}</label>
        {manual ? (
          <select
            id={fieldId}
            value={value}
            disabled={!enabled}
            onChange={(event) => setValue(event.currentTarget.value)}
          >
            <option value="0">OFF</option>
            <option value="1">ON</option>
          </select>
        ) : (
          <input
            id={fieldId}
            type="number"
            min={parameter.min}
            max={parameter.max}
            step={parameter.kind === 'integer' ? 1 : 'any'}
            required
            value={value}
            disabled={!enabled}
            onInput={(event) => setValue(event.currentTarget.value)}
          />
        )}
      </div>
      {parameter.key === 'delayTicks' && value.trim() && Number.isFinite(Number(value)) ? (
        <output>{Math.round((Number(value) / 60) * 1000) / 1000} s</output>
      ) : null}
      <button type="submit" disabled={!enabled || value === String(initial)}>
        {live ? 'Set switch' : 'Apply setting'}
      </button>
      <output>{status}</output>
    </form>
  );
}
