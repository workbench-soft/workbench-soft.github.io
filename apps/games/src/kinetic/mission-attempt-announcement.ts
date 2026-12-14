import { h, render } from 'preact';
import type { MachinePhase } from '../shared/machine-phase.ts';
import { resultCopy } from './result-copy.ts';

export function announceMissionAttempt(phase: MachinePhase) {
  const mount = document.getElementById('mission-attempt-mount');
  if (!mount) return;
  const copy = resultCopy();
  const text = phase === 'victory' ? copy.complete : phase === 'timeout' ? copy.failTitle : '';
  const attempt = phase === 'victory' ? 'won' : phase === 'timeout' ? 'failed' : undefined;
  render(
    h(
      'output',
      {
        id: 'mission-attempt-announcement',
        'aria-live': 'polite',
        'aria-atomic': 'true',
        'data-attempt': attempt,
        lang: copy.lang,
      },
      text,
    ),
    mount,
  );
}
