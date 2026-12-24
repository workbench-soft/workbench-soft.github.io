import type { EditorState } from './state.ts';
import { ARRANGE_PARTS, type ArrangeParts, type ArrangeOperation } from '../shared/machine-arrange-command.ts';
import { planArrangement } from '../shared/machine-arrange-apply.ts';
import { selectedBases } from './group-translation.ts';
import { arrangementContext, arrangementModel } from './arrange-model.ts';
import { readSaveStatus } from './save-status-state.ts';
import { updateFeedback } from './feedback-ui.ts';
import { cancelPointers } from './pointer-edit.ts';
import { arrangeCopy } from './arrange-copy.ts';
import { overlapNotice } from './planar-placement-guard.ts';

export function commitArrangement(s: EditorState, command: ArrangeParts, expected: string) {
  const model = arrangementModel(s, readSaveStatus(s));
  const reason = expected !== arrangementContext(s) ? arrangeCopy().changed : model.reason;
  if (reason) return { sent: false, message: reason };
  const plan = planArrangement(s.design, s.level, command);
  if (plan.blocker) return { sent: false, message: overlapNotice(plan.blocker) };
  if (!plan.design) return { sent: false, message: plan.reason! };
  const sent = s.send(command);
  return {
    sent,
    message: sent ? arrangeCopy().sent : arrangeCopy().notSent,
  };
}

export function performArrangement(s: EditorState, operation: ArrangeOperation, expected = arrangementContext(s)) {
  const command: ArrangeParts = { t: ARRANGE_PARTS, bases: selectedBases(s), operation };
  const reason = arrangementModel(s, readSaveStatus(s)).reason;
  if (reason) {
    updateFeedback('notice', reason);
    return reason;
  }
  cancelPointers(s, arrangeCopy().moveCancelled);
  const result = commitArrangement(s, command, expected);
  updateFeedback('notice', result.message);
  return result.message;
}
