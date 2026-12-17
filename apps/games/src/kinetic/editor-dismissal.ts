import { dismissContextTools } from './context-tool-state.ts';
import { setTool } from './inspector.ts';
import { closeCompactPanels } from './panel-ui.ts';
import type { EditorState } from './state.ts';

export function bindEditorDismissal(s: EditorState) {
  const cancel = () => {
    if (closeCompactPanels()) return true;
    if (!s.placement && s.tool !== 'link') {
      if (!document.getElementById('context-part-tools')) return false;
      dismissContextTools(s);
      s.board.focus({ preventScroll: true });
      return true;
    }
    setTool(s, 'select');
    s.board.focus({ preventScroll: true });
    return true;
  };
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Escape' || event.defaultPrevented || document.querySelector('dialog[open]')) return;
      if (cancel()) {
        event.preventDefault();
        event.stopPropagation();
      }
    },
    { capture: true },
  );
  window.addEventListener('kinetic-cancel-edit', (event) => {
    if (cancel()) event.preventDefault();
  });
}
