import type { EditorState } from './state.ts';
import { droppedKind, isPartDrag } from './library-drop.ts';
import type { Kind } from '../shared/machine.ts';
import { place } from './actions.ts';
import { world } from './viewport.ts';
import { el } from './dom.ts';
import { placementContext, placementUnchanged } from './placement-context.ts';
import { placementPreview } from './placement-preview.ts';
import { readSaveStatus } from './save-status-state.ts';
import { updatePlacement } from './placement-ui.ts';
import { updateFeedback } from './feedback-ui.ts';
import { libraryRowCopy } from './library-row-copy.ts';

export function bindLibraryDrop(s: EditorState) {
  let active: { kind: Kind; context: string } | undefined;
  const clear = () => {
    if (!s.ghost) return;
    s.ghost = null;
    updatePlacement(s);
    s.invalidate();
  };

  el('parts-library').addEventListener('dragstart', (event) => {
    const kind = droppedKind(event.dataTransfer);
    if (kind && !event.defaultPrevented) active = { kind, context: placementContext(s) };
  });
  s.board.addEventListener('dragover', (event) => {
    if (!active || !isPartDrag(event.dataTransfer)) return;
    event.preventDefault();
    if (!placementUnchanged(s, active.context)) {
      active = undefined;
      clear();
      updateFeedback('notice', libraryRowCopy().dragCancelled);
      return;
    }
    const point = world(s, event);
    const valid = placementPreview(s, point, readSaveStatus(s)).valid;
    if (event.dataTransfer) event.dataTransfer.dropEffect = valid ? 'copy' : 'none';
    s.ghost = point;
    updatePlacement(s);
    s.invalidate();
  });
  s.board.addEventListener('dragleave', clear);
  s.board.addEventListener('drop', (event) => {
    if (!active || !isPartDrag(event.dataTransfer)) return;
    event.preventDefault();
    if (droppedKind(event.dataTransfer) === active.kind && active.kind === s.placement) {
      const point = world(s, event);
      place(s, point.x, point.y, active.context);
      s.board.focus();
    }
    active = undefined;
    clear();
  });
  document.addEventListener('dragend', () => {
    if (!active) return;
    active = undefined;
    clear();
  });
}
