import { runTextCopy } from './run-text-copy.ts';
import type { EditorState } from './state.ts';
import type { RunOperation } from '../shared/machine-run-control-command.ts';
import { runClient } from './run-control-state.ts';
import { updateFeedback } from './feedback-ui.ts';
import { runControlModel } from './run-control-model.ts';
import { readSaveStatus } from './save-status-state.ts';
import { mechanicalRunIssue } from '../shared/machine-run-validation.ts';
import { cancelPointers } from './pointer-edit.ts';
import { localRunIssue } from './terrain-reason.ts';

export function submitRunAction(s: EditorState, op: RunOperation, remote: () => boolean) {
  const state = runClient(s),
    issue = localRunIssue(mechanicalRunIssue(s.design, s.level), s.level);
  const model = runControlModel(s, state, readSaveStatus(s), issue);
  if (!model[op.t]) {
    updateFeedback('notice', op.t === 'step' ? model.stepReason : model.speedReason);
    return false;
  }
  state.message = undefined;
  if (op.t === 'step') {
    cancelPointers(s, runTextCopy().moveBeforeStep);
    s.sound.unlock();
  }
  if (s.localSend && state.view && s.revision)
    return s.send({
      t: 'run-command',
      v: 1,
      commandId: crypto.randomUUID(),
      expectedRev: s.revision.rev,
      expectedControlRev: state.view.controlRev,
      runId: state.view.runId ?? null,
      op,
    });
  return remote();
}
