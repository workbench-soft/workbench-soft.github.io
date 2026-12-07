import type { EditorState } from './state.ts';
import { ARRANGE_PARTS, type ArrangeParts, type ArrangeOperation } from '../shared/machine-arrange-command.ts';
import { planArrangement } from '../shared/machine-arrange-apply.ts';
import { selectedBases } from './group-translation.ts';
import { arrangementContext, arrangementModel } from './arrange-model.ts';
import { readSaveStatus } from './save-status-state.ts';
import { updateFeedback } from './feedback-ui.ts';
import { cancelPointers } from './pointer-edit.ts';

export function commitArrangement(s: EditorState, command: ArrangeParts, expected: string) {
  const model = arrangementModel(s, readSaveStatus(s));
  const reason =
    expected !== arrangementContext(s)
      ? 'The selection or workshop changed. Review it before arranging again.'
      : model.reason;
  if (reason) return { sent: false, message: reason };
  const plan = planArrangement(s.design, s.level, command);
  if (!plan.design) return { sent: false, message: plan.reason! };
  const sent = s.send(command);
  return {
    sent,
    message: sent ? 'Selection arrangement sent.' : 'Arrangement was not sent. Review the selection and try again.',
  };
}

export function performArrangement(s: EditorState, operation: ArrangeOperation, expected = arrangementContext(s)) {
  const command: ArrangeParts = { t: ARRANGE_PARTS, bases: selectedBases(s), operation };
  const reason = arrangementModel(s, readSaveStatus(s)).reason;
  if (reason) {
    updateFeedback('notice', reason);
    return reason;
  }
  cancelPointers(s, 'Move cancelled before arranging the selection.');
  const result = commitArrangement(s, command, expected);
  updateFeedback('notice', result.message);
  return result.message;
}
