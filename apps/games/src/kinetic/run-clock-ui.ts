import type { EditorState } from './state.ts';
import { runClient } from './run-control-state.ts';
import { RUN_BUDGET_MS } from '../shared/machine-checkpoint.ts';
import { h, render } from 'preact';

export function updateRunClock(s: EditorState) {
  const output = document.getElementById('run-clock'),
    view = runClient(s).view;
  if (!output?.closest('details')?.open || !view) return;
  const tick = view.phase === 'running' ? '' : ` · Tick ${view.tick}`;
  const text = `${(view.tick / 60).toFixed(view.phase === 'running' ? 1 : 2)} s simulated${tick} · ${Math.ceil((RUN_BUDGET_MS - view.elapsedMs) / 1000)} s active-time budget left`;
  if (output.textContent !== text) render(h('span', null, text), output);
}
