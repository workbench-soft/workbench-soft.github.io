import { applyEdit, type Command } from '../shared/machine-commands.ts';
import type { Blueprint } from '../shared/machine.ts';
import { samePose } from '../shared/machine-edit-base.ts';
import type { RejectedEdit } from './rejected-edit.ts';
import { isFragmentType } from '../shared/machine-fragment-command.ts';
import { isGroupActionType } from '../shared/machine-group-actions.ts';
import { ARRANGE_PARTS } from '../shared/machine-arrange-command.ts';

export type RetryPreview = { edit: Command; label: string } | { reason: string };

export function previewRetry(draft: RejectedEdit, design: Blueprint, level: number): RetryPreview {
  const { edit } = draft.entry.command;
  if (edit.t === ARRANGE_PARTS)
    return { reason: 'Your arrangement was retained. Review the current selection, then choose the action again.' };
  if (edit.t === 'history-undo' || edit.t === 'history-redo')
    return { reason: 'Your undo or redo was retained. Review your current history, then choose Undo or Redo again.' };
  if (isGroupActionType(edit.t))
    return { reason: 'The group action was retained. Review the current parts, then select the group and try again.' };
  if (isFragmentType(edit.t))
    return {
      reason: 'Your group edit was retained. Review the current parts, then select and choose the action again.',
    };
  if (draft.receipt.reason !== 'conflict') return { reason: 'Only revision conflicts can be retried here.' };
  if (edit.t === 'translate-parts')
    return { reason: 'The group move was retained. Review the current parts, then select and move the group again.' };
  if (edit.t !== 'put' && edit.t !== 'edit') return { reason: 'Recreate this connection or deletion manually.' };
  if (!edit.part) return { reason: 'Original part data is unavailable.' };
  const current = design.parts.find((part) => part.id === edit.part?.id);
  if (edit.t === 'put' && current) return { reason: 'This part already exists.' };
  if (edit.t === 'edit' && (!current || !edit.base || !samePose(current, edit.base))) {
    return { reason: 'The original part changed or is missing. Review and edit it manually.' };
  }
  if (!applyEdit(structuredClone(design), level, edit)) {
    return { reason: 'The edit is not allowed in the current mission.' };
  }
  const { kind, x, y, a } = edit.part;
  return {
    edit,
    label:
      (edit.t === 'put' ? 'Place ' : 'Move or rotate ') +
      kind +
      ' at ' +
      x +
      ', ' +
      y +
      ' (' +
      Math.round((a * 180) / Math.PI) +
      '°)',
  };
}
