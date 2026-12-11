import { selectionEditCopy } from './selection-edit-copy.ts';
import { selectionActionModel, type SelectionAction } from './selection-action-model.ts';
import { selectionUnchanged } from './selection-action-context.ts';
import { readSaveStatus } from './save-status-state.ts';
import { deleteCopy } from './delete-copy.ts';
import { readClipboard } from './clipboard-state.ts';
import { selectionFeedback } from './selection-action-feedback.ts';
import type { EditorState } from './state.ts';

export function allowSelectionAction(s: EditorState, action: SelectionAction, expected?: string) {
  if (!selectionUnchanged(s, expected)) {
    selectionFeedback(s, selectionEditCopy().changed);
    return false;
  }
  const model = selectionActionModel(s, readSaveStatus(s), readClipboard(s).busy);
  if (model[action]) return true;
  const reason = readClipboard(s).busy
    ? deleteCopy().clipboard
    : action === 'copy'
      ? model.copyNote
      : action === 'duplicate'
        ? model.duplicateReason
        : action === 'delete'
          ? model.deleteReason
          : model.editReason;
  selectionFeedback(s, reason);
  return false;
}
