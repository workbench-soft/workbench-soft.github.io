import { remapFragment, type ClipboardFragment } from '../shared/machine-fragment.ts';
import { applyInsertFragment } from '../shared/machine-fragment-apply.ts';
import type { InsertFragment } from '../shared/machine-fragment-command.ts';
import { sceneBounds } from './viewport-fit.ts';
import { setTool } from './inspector.ts';
import { rememberSelectionAction } from './selection-action-confirmation.ts';
import { selectionFeedback } from './selection-action-feedback.ts';
import type { EditorState } from './state.ts';
import { editNoticesCopy } from './edit-notices-copy.ts';
import { clearCopyParts } from '../shared/machine-copy-placement.ts';

export function fragmentOffset(fragment: ClipboardFragment, centre: { x: number; y: number }) {
  const bounds = sceneBounds(fragment.design.parts);
  return { dx: centre.x - (bounds.left + bounds.right) / 2, dy: centre.y - (bounds.top + bounds.bottom) / 2 };
}

export function insertSelection(
  s: EditorState,
  source: ClipboardFragment,
  dx: number,
  dy: number,
  action: 'duplicate' | 'paste',
  externalLinks = 0,
) {
  const fragment = remapFragment(source, dx, dy);
  if (!fragment) {
    selectionFeedback(s, editNoticesCopy().outside);
    return false;
  }
  const parts = clearCopyParts(s.design, fragment.parts);
  if (!parts) {
    selectionFeedback(s, editNoticesCopy().noFit);
    return false;
  }
  const edit: InsertFragment = { t: 'insert-fragment', fragment: { ...fragment, parts } };
  if (!applyInsertFragment(structuredClone(s.design), s.level, edit)) {
    selectionFeedback(s, editNoticesCopy().noFit);
    return false;
  }
  setTool(s, 'select');
  if (!s.send(edit)) {
    selectionFeedback(s, editNoticesCopy().notQueued);
    return false;
  }
  rememberSelectionAction(s, edit, action, externalLinks);
  return true;
}
