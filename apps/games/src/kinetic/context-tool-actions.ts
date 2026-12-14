import type { EditorState } from './state.ts';
import { contextToolModel, type ContextToolAction } from './context-tool-model.ts';
import { selectionUnchanged } from './selection-action-context.ts';
import { performPartAction } from './part-actions-ui.ts';
import { performSelectionAction } from './selection-actions.ts';
import { dismissContextTools } from './context-tool-state.ts';
import { revealPanel } from './panel-ui.ts';
import { revealPanelFocus } from './panel-focus.ts';
import { openContainingDetails } from './inspector-reveal.ts';
import { selectionPanelCopy } from '../components/kinetic/selection-panel-copy.ts';

export function performContextTool(
  s: EditorState,
  action: ContextToolAction,
  expected: string,
  blocked?: () => boolean,
  rotate?: (direction: number) => void,
) {
  if (blocked?.() || !selectionUnchanged(s, expected)) return;
  const model = contextToolModel(s);
  if (!model) return;
  if (action === 'close') {
    dismissContextTools(s);
    s.board.focus({ preventScroll: true });
  } else if (action === 'properties') {
    revealPanel('inspector');
    requestAnimationFrame(() => {
      if (!selectionUnchanged(s, expected)) return;
      // A quick Back or a different panel must not hand focus to a hidden inspector.
      const inspector = document.getElementById('inspector-panel');
      if (!inspector || inspector.hidden || inspector.closest('[hidden]')) return;
      const target =
        document.querySelector<HTMLElement>('#precise-panel > details > summary') ??
        document.getElementById('inspector-title');
      if (!target) return;
      openContainingDetails(target);
      target.focus({ preventScroll: true });
      revealPanelFocus(target);
    });
  } else if (action === 'delete') {
    if (
      model.delete &&
      window.confirm(selectionPanelCopy().deleteNote) &&
      !blocked?.() &&
      selectionUnchanged(s, expected) &&
      contextToolModel(s)?.delete
    )
      void performSelectionAction(s, 'delete', expected);
  } else if (model.showRotate && model.rotate) {
    if (rotate) rotate(action === 'rotate-left' ? -1 : 1);
    else performPartAction(s, action);
  }
}
