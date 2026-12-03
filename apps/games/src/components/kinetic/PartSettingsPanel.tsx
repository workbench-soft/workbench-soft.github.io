import { useState } from 'preact/hooks';
import { MAX_DELAY_TICKS } from '../../shared/machine-part-settings.ts';

type Props = {
  kind: 'manualSwitch' | 'adjustableTimer';
  initial: number;
  enabled: boolean;
  live?: boolean;
  onApply: (value: number) => string;
};

export function PartSettingsPanel({ kind, initial, enabled, live, onApply }: Props) {
  const [value, setValue] = useState(String(initial));
  const [status, setStatus] = useState('');
  const manual = kind === 'manualSwitch';
  return (
    <form
      class="precise-panel"
      onSubmit={(event) => {
        event.preventDefault();
        if (enabled && value.trim()) setStatus(onApply(Number(value)));
      }}
    >
      <div class="precise-field">
        <label htmlFor="part-setting">
          {manual ? (live ? 'Live switch state' : 'Initial switch state') : 'Delay (60 ticks = 1 second)'}
        </label>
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
            min={1}
            max={MAX_DELAY_TICKS}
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
        {live ? 'Set switch' : 'Apply setting'}
      </button>
      <output>{status}</output>
    </form>
  );
}
