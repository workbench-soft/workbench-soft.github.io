import type { MachinePhase } from '../shared/machine-phase.ts';
import { resultCopy } from './result-copy.ts';

export function announceMissionAttempt(phase: MachinePhase) {
  const output = document.getElementById('mission-attempt-announcement');
  if (!output) return;
  const copy = resultCopy();
  const text = phase === 'victory' ? copy.complete : phase === 'timeout' ? copy.failTitle : '';
  if (phase === 'victory') output.dataset.attempt = 'won';
  else if (phase === 'timeout') output.dataset.attempt = 'failed';
  else delete output.dataset.attempt;
  if (output.textContent === text && output.lang === copy.lang) return;
  output.lang = copy.lang;
  output.textContent = text;
}
