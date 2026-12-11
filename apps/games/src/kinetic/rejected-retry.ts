import { applyEdit, type Command } from '../shared/machine-commands.ts';
import type { Blueprint } from '../shared/machine.ts';
import { fill } from './i18n/define.ts';
import { partName } from './part-name.ts';
import { editNoticeCopy } from './edit-notice-copy.ts';
import { samePose } from '../shared/machine-edit-base.ts';
import type { RejectedEdit } from './rejected-edit.ts';
import { isFragmentType } from '../shared/machine-fragment-command.ts';
import { isGroupActionType } from '../shared/machine-group-actions.ts';
import { ARRANGE_PARTS } from '../shared/machine-arrange-command.ts';

export type RetryPreview = { edit: Command; label: string } | { reason: string };

export function previewRetry(draft: RejectedEdit, design: Blueprint, level: number): RetryPreview {
  const { edit } = draft.entry.command;
  const copy = editNoticeCopy();
  if (edit.t === ARRANGE_PARTS) return { reason: copy.arrangement };
  if (edit.t === 'history-undo' || edit.t === 'history-redo') return { reason: copy.history };
  if (isGroupActionType(edit.t)) return { reason: copy.groupAction };
  if (isFragmentType(edit.t))
    return {
      reason: copy.groupEdit,
    };
  if (draft.receipt.reason !== 'conflict') return { reason: copy.conflictOnly };
  if (edit.t === 'translate-parts') return { reason: copy.groupMove };
  if (edit.t !== 'put' && edit.t !== 'edit') return { reason: copy.manual };
  if (!edit.part) return { reason: copy.noPartData };
  const current = design.parts.find((part) => part.id === edit.part?.id);
  if (edit.t === 'put' && current) return { reason: copy.exists };
  if (edit.t === 'edit' && (!current || !edit.base || !samePose(current, edit.base))) {
    return { reason: copy.partChanged };
  }
  if (!applyEdit(structuredClone(design), level, edit)) {
    return { reason: copy.notAllowed };
  }
  const { kind, x, y, a } = edit.part;
  return {
    edit,
    label: fill(edit.t === 'put' ? copy.placeLabel : copy.moveLabel, {
      part: partName(kind),
      x,
      y,
      angle: Math.round((a * 180) / Math.PI),
    }),
  };
}
