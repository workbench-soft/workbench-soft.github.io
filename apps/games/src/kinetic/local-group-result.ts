import { isDuplicateParts, type DuplicateParts } from '../shared/machine-group-actions.ts';
import type { Command } from '../shared/machine-commands.ts';
import type { EditorState } from './state.ts';
import type { LocalDraft } from './local-draft-record.ts';
import type { LocalDraftController } from './local-editor-controller.ts';
import { localController } from './local-edit-session.ts';
import { applyCopySelection, captureCopySelection, type CopySelection } from './group-copy-selection.ts';
import { selectionFeedback } from './selection-action-feedback.ts';

type Intent = {
  selection: CopySelection;
  controller: LocalDraftController;
  send: EditorState['localSend'];
  project: string;
  revision: number;
};
const intents = new WeakMap<EditorState, Intent>();
export const forgetLocalGroupCopies = (s: EditorState) => intents.delete(s);

export function rememberLocalGroupCopies(s: EditorState, edit: DuplicateParts) {
  const controller = localController(s);
  if (!controller || !s.localSend) return;
  intents.set(s, {
    selection: captureCopySelection(s, edit),
    controller,
    send: s.localSend,
    project: controller.draft.id,
    revision: controller.draft.revision,
  });
}

// Only a successful saved commit whose design has finished applying may call this hook.
export function settleLocalGroupCopies(s: EditorState, draft: LocalDraft, command: Command): boolean {
  const intent = intents.get(s);
  if (!intent) return false;
  intents.delete(s);
  if (
    !isDuplicateParts(command) ||
    !s.connected ||
    s.localSend !== intent.send ||
    localController(s) !== intent.controller ||
    s.room !== 'local-' + intent.project ||
    draft.id !== intent.project ||
    intent.controller.draft.id !== intent.project ||
    draft.revision !== intent.revision + 1 ||
    intent.controller.draft.revision !== draft.revision ||
    s.revision?.rev !== draft.revision
  )
    return false;
  const applied = applyCopySelection(s, command, intent.selection);
  if (applied) selectionFeedback(s, `Duplicated ${command.bases.length} parts. Saved on this device.`);
  return applied;
}
