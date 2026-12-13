import { useState } from 'preact/hooks';
import { partsPanelCopy } from './parts-panel-copy.ts';

type Props = { enabled: boolean; active: boolean; paused: boolean; onPress: () => string };

export function PulseButtonPanel({ enabled, active, paused, onPress }: Props) {
  const [status, setStatus] = useState('');
  const t = partsPanelCopy();
  return (
    <div class="precise-panel" lang={t.lang}>
      <p>{t.pulseHelp}</p>
      <button id="press-pulse-button" type="button" disabled={!enabled} onClick={() => setStatus(onPress())}>
        {t.press}
      </button>
      <output aria-live="polite">
        {active ? t.high : t.low}
        {paused ? ' · ' + t.afterResume : ''}
      </output>
      <output>{status}</output>
    </div>
  );
}
