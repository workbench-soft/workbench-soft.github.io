import type { EditorState } from './state.ts';
import { cancelPointers } from './pointer-edit.ts';
import { updateToolCursor } from './tool-cursor.ts';

export function bindHeldTools(s: EditorState) {
  const setHeldTool = (tool: EditorState['heldTool']) => {
    if (s.heldTool === tool) return;
    s.heldTool = tool;
    if (s.activePointer !== null || s.touch.points.size) cancelPointers(s);
    updateToolCursor(s);
  };
  const reset = () => setHeldTool(null);
  s.board.addEventListener('blur', reset);
  const view = s.board.ownerDocument?.defaultView;
  view?.addEventListener('blur', reset);
  view?.addEventListener('keyup', (event) => {
    const key = event.key.toLowerCase();
    if ((key === 'p' && s.heldTool === 'swap') || (key === 'o' && s.heldTool === 'orbit')) reset();
  });

  return (event: KeyboardEvent) => {
    if (event.key === 'Escape') reset();
    const key = event.key.toLowerCase();
    if (key !== 'p' && key !== 'o') return false;
    event.preventDefault();
    if (!event.repeat) setHeldTool(key === 'p' ? 'swap' : 'orbit');
    return true;
  };
}
