import { useState } from 'preact/hooks';

type Props = { enabled: boolean; active: boolean; paused: boolean; onPress: () => string };

export function PulseButtonPanel({ enabled, active, paused, onPress }: Props) {
  const [status, setStatus] = useState('');
  return (
    <div class="precise-panel">
      <p>A press sends six HIGH ticks (0.1 s), then releases automatically.</p>
      <button id="press-pulse-button" type="button" disabled={!enabled} onClick={() => setStatus(onPress())}>
        Press pulse button
      </button>
      <output aria-live="polite">
        {active ? 'Output HIGH' : 'Output LOW'}
        {paused ? ' · Pulse advances after Resume.' : ''}
      </output>
      <output>{status}</output>
    </div>
  );
}
