import { canEditScene } from './scene-edit-guard.ts';
import type { EditorState } from './state.ts';
import { droppedKind, isPartDrag } from './library-drop.ts';
import { canAddPart } from '../shared/machine-inventory.ts';
import type { Kind } from '../shared/machine.ts';
import { place } from './actions.ts';
import { world } from './viewport.ts';
import { el } from './dom.ts';

export function bindLibraryDrop(s: EditorState) {
  let active: { kind: Kind; level: number } | undefined;
  const clear = () => {
    if (!s.ghost) return;
    s.ghost = null;
    s.invalidate();
  };
  const allowed = () =>
    active &&
    active.level === s.level &&
    active.kind === s.placement &&
    canEditScene(s) &&
    canAddPart(s.design.parts, s.level, active.kind);

  el('parts-library').addEventListener('dragstart', (event) => {
    const kind = droppedKind(event.dataTransfer);
    if (kind && !event.defaultPrevented) active = { kind, level: s.level };
  });
  s.board.addEventListener('dragover', (event) => {
    if (!active || !isPartDrag(event.dataTransfer)) return;
    event.preventDefault();
    const valid = !!allowed();
    if (event.dataTransfer) event.dataTransfer.dropEffect = valid ? 'copy' : 'none';
    s.ghost = valid ? world(s, event) : null;
    s.invalidate();
  });
  s.board.addEventListener('dragleave', clear);
  s.board.addEventListener('drop', (event) => {
    if (!active || !isPartDrag(event.dataTransfer)) return;
    event.preventDefault();
    if (allowed() && droppedKind(event.dataTransfer) === active.kind) {
      const point = world(s, event);
      place(s, point.x, point.y);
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
