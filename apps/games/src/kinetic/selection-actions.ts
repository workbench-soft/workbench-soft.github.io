import { extractFragment } from '../shared/machine-fragment.ts';
import { copyPart } from '../shared/machine-part-settings.ts';
import type { DeleteParts } from '../shared/machine-fragment-command.ts';
import { selectedEditableParts, type SelectionAction } from './selection-action-model.ts';
import { allowSelectionAction } from './selection-action-guard.ts';
import { selectionIds } from './selection-state.ts';
import { copySelection } from './clipboard-copy.ts';
import { pasteSelection } from './clipboard-paste.ts';
import { insertSelection } from './fragment-placement.ts';
import { rememberSelectionAction } from './selection-action-confirmation.ts';
import { selectionFeedback } from './selection-action-feedback.ts';
import { setTool } from './inspector.ts';
import { performGroupAction } from './group-actions.ts';
import type { EditorState } from './state.ts';

export async function performSelectionAction(s: EditorState, action: SelectionAction, expected?: string) {
  if (action === 'copy') return copySelection(s, expected);
  if (action === 'paste') return pasteSelection(s, expected);
  if (!allowSelectionAction(s, action, expected)) return false;
  if (action === 'duplicate' && selectionIds(s).length > 1) return performGroupAction(s, action);
  if (action === 'duplicate') {
    const source = extractFragment(s.design, selectionIds(s));
    if (source) return insertSelection(s, source.fragment, 24, 24, 'duplicate', source.externalLinks);
    selectionFeedback(s, 'This selection cannot be duplicated. Review its parts and connections.');
    return false;
  }
  const edit: DeleteParts = { t: 'delete-parts', bases: selectedEditableParts(s).map(copyPart) };
  setTool(s, 'select');
  if (!s.send(edit)) {
    selectionFeedback(s, 'The selection change could not be queued. Wait for synchronization and try again.');
    return false;
  }
  rememberSelectionAction(s, edit, action);
  return true;
}
