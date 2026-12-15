import type { EditorState } from './state.ts';
import { groupActionPlan, groupActionUnavailable, type GroupAction } from './group-action-plan.ts';
import { readSaveStatus } from './save-status-state.ts';
import { updateFeedback } from './feedback-ui.ts';
import { setTool } from './inspector.ts';
import { isDuplicateParts, type DuplicateParts } from '../shared/machine-group-actions.ts';
import { clearCopyParts } from '../shared/machine-copy-placement.ts';
import { rememberGroupCopies } from './group-action-result.ts';
import { rememberLocalGroupCopies } from './local-group-result.ts';
import { groupActionCopy } from './group-action-copy.ts';
import { editNoticesCopy } from './edit-notices-copy.ts';

function clearGroupCopy(s: EditorState, command: DuplicateParts): DuplicateParts | undefined {
  const parts = command.bases.map((base, index) => ({
    ...base,
    id: command.ids[index],
    x: base.x + command.dx,
    y: base.y + command.dy,
  }));
  const placed = clearCopyParts(s.design, parts);
  if (!placed) return;
  if (placed === parts) return command;
  return { ...command, dx: placed[0].x - command.bases[0].x, dy: placed[0].y - command.bases[0].y };
}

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
  const command = isDuplicateParts(plan.command) ? clearGroupCopy(s, plan.command) : plan.command;
  if (!command) {
    updateFeedback('notice', editNoticesCopy().noFit);
    return false;
  }
  if (!s.send(command)) return false;
  if (isDuplicateParts(command)) {
    if (s.localSend) rememberLocalGroupCopies(s, command);
    else rememberGroupCopies(s, command);
  }
  const t = groupActionCopy();
  updateFeedback(
    'notice',
    s.localSend
      ? action === 'duplicate'
        ? t.duplicatingLocal
        : t.deletingLocal
      : action === 'duplicate'
        ? t.duplicatingRoom
        : t.deletingRoom,
  );
  return true;
}
