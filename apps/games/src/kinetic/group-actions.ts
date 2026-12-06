import type { EditorState } from './state.ts';
import { groupActionPlan, groupActionUnavailable, type GroupAction } from './group-action-plan.ts';
import { readSaveStatus } from './save-status-state.ts';
import { updateFeedback } from './feedback-ui.ts';
import { setTool } from './inspector.ts';
import { isDuplicateParts } from '../shared/machine-group-actions.ts';
import { rememberGroupCopies } from './group-action-result.ts';
import { rememberLocalGroupCopies } from './local-group-result.ts';

export function performGroupAction(s: EditorState, action: GroupAction): boolean {
  const reason = groupActionUnavailable(s, readSaveStatus(s));
  if (reason) {
    updateFeedback('notice', reason);
    return false;
  }
  setTool(s, 'select');
  const plan = groupActionPlan(s, action, readSaveStatus(s), () => crypto.randomUUID());
  if (!plan.command) {
    updateFeedback('notice', plan.reason);
    return false;
  }
  if (!s.send(plan.command)) return false;
  if (isDuplicateParts(plan.command)) {
    if (s.localSend) rememberLocalGroupCopies(s, plan.command);
    else rememberGroupCopies(s, plan.command);
  }
  updateFeedback(
    'notice',
    s.localSend
      ? action === 'duplicate'
        ? 'Duplicating selection. Copies are selected after the local project is saved.'
        : 'Deleting selection. Waiting for the local project to save.'
      : action === 'duplicate'
        ? 'Duplicating selection. Copies are selected after the room confirms the change.'
        : 'Deleting selection. Waiting for the room to confirm the change.',
  );
  return true;
}
