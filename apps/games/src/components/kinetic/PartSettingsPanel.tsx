import { useState } from 'preact/hooks';
import type { InstanceParameter } from '../../shared/machine-instance-parameters.ts';
import { settingLabel } from '../../kinetic/genre-shape-copy.ts';
import { settingError, settingRange, settingValue, UNCHANGED_SETTING } from '../../kinetic/part-setting-value.ts';
import { fill } from '../../kinetic/i18n/define.ts';
import { partsPanelCopy } from './parts-panel-copy.ts';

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
  const [attempted, setAttempted] = useState(false);
  const parsed = settingValue(parameter, value);
  const error = settingError(parameter, parsed);
  const t = partsPanelCopy();
  return (
    <form
      class="precise-panel"
      lang={t.lang}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (!enabled) return;
        setAttempted(true);
        if (error) {
          setStatus(error);
          event.currentTarget.querySelector<HTMLElement>('#' + fieldId)?.focus();
          return;
        }
        const message = onApply(parsed);
        setStatus(message);
        if (message === UNCHANGED_SETTING) setValue(String(initial));
      }}
    >
      <div class="precise-field">
        <label htmlFor={fieldId}>{live ? t.liveSwitch : settingLabel(parameter)}</label>
        {parameter.kind === 'boolean' ? (
          <select
            id={fieldId}
            value={value}
            disabled={!enabled}
            onChange={(event) => setValue(event.currentTarget.value)}
          >
            <option value="0">{t.off}</option>
            <option value="1">{t.on}</option>
          </select>
        ) : (
          <>
            <input
              id={fieldId}
              type="text"
              inputMode={parameter.kind === 'integer' ? 'numeric' : 'decimal'}
              required
              aria-invalid={attempted && !!error}
              aria-describedby={fieldId + '-help ' + fieldId + '-status'}
              value={value}
              disabled={!enabled}
              onInput={(event) => {
                setValue(event.currentTarget.value);
                setStatus('');
              }}
            />
            <p id={fieldId + '-help'}>{settingRange(parameter)}</p>
          </>
        )}
      </div>
      {parameter.key === 'delayTicks' && !error ? (
        <output>{fill(t.seconds, { n: Math.round((parsed / 60) * 1000) / 1000 })}</output>
      ) : null}
      <button type="submit" disabled={!enabled || value === String(initial)}>
        {live ? t.setSwitch : t.apply}
      </button>
      <output id={fieldId + '-status'}>{status}</output>
    </form>
  );
}
