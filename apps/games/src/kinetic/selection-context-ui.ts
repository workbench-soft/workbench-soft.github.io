import { selectionEditCopy } from './selection-edit-copy.ts';
import type { EditorState } from './state.ts';
import type { SelectionContext, SelectionContextAction } from './selection-context-model.ts';
import { selectionCount } from './selection-state.ts';
import { openContainingDetails } from './inspector-reveal.ts';
import { cancelPointers } from './pointer-edit.ts';
import { fitWorkbench } from './fit-workbench.ts';
import { revealPanelFocus } from './panel-focus.ts';

export function navigateSelectionContext(s: EditorState, model: SelectionContext, action: SelectionContextAction) {
  if (s.selected !== model.id || selectionCount(s) !== model.count) return;
  if (action === 'fit') {
    cancelPointers(s, selectionEditCopy().moveBeforeView);
    fitWorkbench(s, true);
    s.board.focus({ preventScroll: true });
    return;
  }
  if (action === 'connections' && !model.connectionLabel) return;
  if (action === 'settings' && !model.settingsLabel) return;
  const primary = action === 'connections' ? document.getElementById('connection-on-board') : null;
  const target =
    primary && !primary.closest('[hidden]')
      ? primary
      : document.getElementById(action === 'connections' ? 'connection-port' : model.settingsTarget);
  if (!target) return;
  openContainingDetails(target);
  // A locked control still has a readable section; never activate it automatically.
  const fallback =
    action === 'settings'
      ? document.getElementById('part-settings-panel')
      : document.querySelector<HTMLElement>('#inspector-connections > summary');
  const focus = target.matches(':disabled') ? fallback : target;
  focus?.focus({ preventScroll: true });
  if (focus) revealPanelFocus(focus);
}
