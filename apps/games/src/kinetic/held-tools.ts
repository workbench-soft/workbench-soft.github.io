import type { EditorState } from './state.ts';
import { cancelPointers } from './pointer-edit.ts';
import { updateToolCursor } from './tool-cursor.ts';

const spaceTapMs = 250;

export function bindHeldTools(s: EditorState, onSpaceTap: () => void) {
  let spaceTapStart: number | undefined;
  const setHeldTool = (tool: EditorState['heldTool']) => {
    if (s.heldTool === tool) return;
    s.heldTool = tool;
    if (s.activePointer !== null || s.touch.points.size) cancelPointers(s);
    updateToolCursor(s);
  };
  const useSpace = () => {
    spaceTapStart = undefined;
  };
  const reset = () => {
    useSpace();
    setHeldTool(null);
  };
  const workbench = s.board.parentElement ?? s.board;
  workbench.addEventListener('pointerdown', useSpace, { capture: true });
  workbench.addEventListener('wheel', useSpace, { capture: true });
  s.board.addEventListener('blur', reset);
  const view = s.board.ownerDocument?.defaultView;
  view?.addEventListener('blur', reset);
  view?.addEventListener('keyup', (event) => {
    if (event.key === 'Alt' && s.heldTool === 'orbit' && !event.altKey) reset();
    if (event.key !== ' ' || s.heldTool !== 'swap') return;
    event.preventDefault();
    const tapped = spaceTapStart !== undefined && performance.now() - spaceTapStart <= spaceTapMs;
    reset();
    if (tapped) onSpaceTap();
  });

  return (event: KeyboardEvent) => {
    if (event.key === 'Escape') reset();
    if (event.key !== ' ') useSpace();
    if (event.defaultPrevented || event.isComposing || event.metaKey || event.ctrlKey || event.shiftKey) return false;
    if (event.key === 'Alt') {
      event.preventDefault();
      if (s.heldTool !== 'swap') setHeldTool('orbit');
      return true;
    }
    if (event.key !== ' ' || event.altKey) return false;
    event.preventDefault();
    if (!event.repeat) {
      spaceTapStart = s.activePointer === null ? performance.now() : undefined;
      setHeldTool('swap');
    }
    return true;
  };
}
