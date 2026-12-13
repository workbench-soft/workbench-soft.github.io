import type { EditorState } from './state.ts';
import { ARRANGE_PARTS } from '../shared/machine-arrange-command.ts';
import { arrangedParts } from '../shared/machine-arrange-geometry.ts';
import { arrangementContext, arrangementModel } from './arrange-model.ts';
import { readSaveStatus } from './save-status-state.ts';
import { commitArrangement } from './arrange-actions.ts';
import { updateFeedback } from './feedback-ui.ts';
import { editNoticeCopy } from './edit-notice-copy.ts';
import { rotationDrags, restoreRotationPreview } from './rotation-state.ts';

export function finishRotationDrag(s: EditorState, commit: boolean, reason = editNoticeCopy().rotationCancelled) {
  const drag = rotationDrags.get(s);
  if (!drag) return false;
  rotationDrags.delete(s);
  const result =
    commit && drag.angle !== 0
      ? commitArrangement(
          s,
          { t: ARRANGE_PARTS, bases: drag.bases, operation: { t: 'rotate', angle: drag.angle } },
          drag.context,
        )
      : { sent: false, message: reason };
  if (!result.sent) restoreRotationPreview(s, drag);
  if (!commit || drag.angle !== 0) updateFeedback('notice', result.message);
  return true;
}

// Full snapshots already replaced preview poses; never overwrite them while cancelling.
export function restoreRotationDrag(s: EditorState, replaced = false) {
  const drag = rotationDrags.get(s);
  if (!drag) return;
  if (replaced || drag.context !== arrangementContext(s) || !arrangementModel(s, readSaveStatus(s)).rotate) {
    rotationDrags.delete(s);
    updateFeedback('notice', editNoticeCopy().rotationChanged);
    return;
  }
  for (const part of arrangedParts(drag.bases, { t: 'rotate', angle: drag.angle })) s.current.set(part.id, part);
}
