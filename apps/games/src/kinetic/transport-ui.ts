import { workbenchNoticeCopy } from './workbench-notice-copy.ts';
import { mechanicalRunIssue } from '../shared/machine-run-validation.ts';
import { h, render } from 'preact';
import { SimulationTransport } from '../components/kinetic/SimulationTransport.tsx';
import { transportModel, type TransportAction } from './transport-model.ts';
import type { EditorState } from './state.ts';
import { el } from './dom.ts';
import { cancelPointers } from './pointer-edit.ts';
import { setTool } from './inspector.ts';
import { runClient } from './run-control-state.ts';
import { runControlModel } from './run-control-model.ts';
import { readSaveStatus } from './save-status-state.ts';
import { submitRunControl } from './run-outbox-ui.ts';
import { updateRunClock } from './run-clock-ui.ts';
import { updateStarterHint } from './starter-hint.ts';
import { updateEmptyBoardHint } from './empty-board-hint.ts';
import { updateRunOutcome } from './run-outcome-ui.ts';
import { isReconnecting, reconnectingLabel } from './reconnecting-copy.ts';
import { gatedRun, gatedTransport } from './transport-policy.ts';
import { localRunIssue } from './terrain-reason.ts';
import { updateMissionReset } from './mission-reset-ui.ts';

const rendered = new WeakMap<EditorState, string>();

function modelFor(s: EditorState) {
  const issue = s.running ? undefined : localRunIssue(mechanicalRunIssue(s.design, s.level), s.level);
  const run = runControlModel(s, runClient(s), readSaveStatus(s), issue);
  const model = transportModel(s.connected, s.phase, s.member?.role !== 'viewer' && !run.reason, issue);
  const label = isReconnecting(s) ? reconnectingLabel() : model.label;
  return gatedTransport(s, { ...model, label, blockedReason: run.reason || model.blockedReason });
}

export function simulationAction(s: EditorState, action: TransportAction) {
  if (!modelFor(s)[action]) return;
  if (action === 'play') {
    cancelPointers(s, workbenchNoticeCopy().moveBeforeMode);
    setTool(s, 'select', null, { quiet: true });
  }
  s.send({ t: action });
}

export function updateTransport(s: EditorState) {
  updateMissionReset(s);
  const model = modelFor(s);
  const run = gatedRun(
    s,
    runControlModel(s, runClient(s), readSaveStatus(s), localRunIssue(mechanicalRunIssue(s.design, s.level), s.level)),
  );
  updateStarterHint(s, model, () => simulationAction(s, 'play'));
  updateEmptyBoardHint(s);
  const control = (action: TransportAction) => () => simulationAction(s, action);
  updateRunOutcome(s, { canControl: model.reset, reset: control('reset'), play: control('play') });
  const { tick: _, elapsedMs: __, ...stable } = run;
  const key = JSON.stringify([model, stable]);
  if (rendered.get(s) === key) {
    updateRunClock(s);
    return;
  }
  render(
    h(SimulationTransport, {
      model,
      run,
      onAction: (action) => simulationAction(s, action),
      onStep: () => submitRunControl(s, { t: 'step', expectedTick: runClient(s).view?.tick ?? 0 }),
      onSpeed: (speed) => submitRunControl(s, { t: 'speed', speed }),
      onTiming: () => updateRunClock(s),
    }),
    el('transport-panel'),
  );
  rendered.set(s, key);
  updateRunClock(s);
}
