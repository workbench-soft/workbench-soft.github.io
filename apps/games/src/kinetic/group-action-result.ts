import { isDuplicateParts, type DuplicateParts } from '../shared/machine-group-actions.ts';
import type { EditorState } from './state.ts';
import type { PendingEdit } from './outbox-record.ts';
import type { Receipt } from './outbox-flight.ts';
import { applyCopySelection, captureCopySelection, type CopySelection } from './group-copy-selection.ts';
import { selectionFeedback } from './selection-action-feedback.ts';
import { groupActionCopy } from './group-action-copy.ts';
import { countText } from './i18n/count-text.ts';

type Intent = { selection: CopySelection; actor?: string };
const intents = new WeakMap<EditorState, Intent>();
export const forgetGroupCopies = (s: EditorState) => intents.delete(s);

export function rememberGroupCopies(s: EditorState, edit: DuplicateParts) {
  intents.set(s, { selection: captureCopySelection(s, edit), actor: s.member?.participantId });
}

export function settleGroupCopies(s: EditorState, pending: PendingEdit, receipt: Receipt): boolean {
  const intent = intents.get(s);
  if (!intent) return false;
  intents.delete(s);
  const edit = pending.command.edit;
  if (
    !isDuplicateParts(edit) ||
    receipt.t !== 'edit-ack' ||
    receipt.commandId !== pending.command.commandId ||
    receipt.rev !== pending.command.expectedRev + 1 ||
    !s.revision ||
    s.revision.rev < receipt.rev ||
    s.member?.participantId !== intent.actor
  )
    return false;
  const applied = applyCopySelection(s, edit, intent.selection);
  if (applied) {
    const t = groupActionCopy();
    selectionFeedback(s, countText(t.lang, t.duplicated, edit.bases.length));
  }
  return applied;
}
