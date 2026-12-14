import { partEditCopy } from './part-edit-copy.ts';
import type { EditorState } from './state.ts';
import { world, zoom } from './viewport.ts';
import { bindPointerMove } from './pointer-move.ts';
import { bindLibraryDrop } from './library-drop-input.ts';
import { editAtPointer, finish, cancelPointers } from './pointer-edit.ts';
import { beginTouch, bindBoardTouchDefaults, deferTouchTap, endTouch } from './pointer-touch.ts';
import { updatePlacement } from './placement-ui.ts';
import { canEditScene } from './scene-edit-guard.ts';
import { placementContext } from './placement-context.ts';
import { place } from './placement-action.ts';
import { openKeyboardGroupMenu, openPointerGroupMenu } from './group-context-menu.ts';
import { rightClickGesture } from './right-click-gesture.ts';
import { beginViewRotation, completeRotationPress } from './view-rotation-drag.ts';
import { updateToolCursor, pointerTool } from './tool-cursor.ts';

function releasePlacement(s: EditorState, e: PointerEvent, context: string) {
  const bounds = s.board.getBoundingClientRect();
  if (e.clientX < bounds.left || e.clientX >= bounds.right || e.clientY < bounds.top || e.clientY >= bounds.bottom)
    return;
  const { x, y } = world(s, e);
  place(s, x, y, context);
}

export function bindPointers(s: EditorState, shortcutsEnabled = () => true) {
  bindBoardTouchDefaults(s.board);
  const right = rightClickGesture();
  let pendingPlacement: string | undefined;
  const endPointer = (e: PointerEvent, commit: boolean) => {
    const rightClick = right.finish(e);
    const consumed = !s.turning && endTouch(s, e, commit);
    if (e.pointerId !== s.activePointer) return;
    const rotation = s.turning;
    s.activePointer = null;
    if (commit && !s.turning && pendingPlacement !== undefined) releasePlacement(s, e, pendingPlacement);
    pendingPlacement = undefined;
    finish(s, commit && !consumed);
    if (commit) completeRotationPress(s, rotation, e);
    if (commit && rightClick) openPointerGroupMenu(s, e);
  };
  s.board.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch' && s.touch.points.size) return;
    const altDrag =
      e.button === 0 &&
      e.altKey &&
      !e.shiftKey &&
      !e.ctrlKey &&
      !e.metaKey &&
      e.pointerType !== 'touch' &&
      s.heldTool !== 'swap' &&
      shortcutsEnabled();
    if (e.button === 1 || altDrag) {
      if (s.activePointer === null) pendingPlacement = undefined;
      beginViewRotation(s, e, altDrag ? 'modifier' : 'middle');
      return;
    }
    if (beginTouch(s, e) || s.activePointer !== null) return;
    pendingPlacement = undefined;
    right.begin(e);
    s.activePointer = e.pointerId;
    s.velocity = { x: 0, y: 0 };
    s.board.focus({ preventScroll: true });
    s.board.setPointerCapture(e.pointerId);
    s.samples = [{ x: e.clientX, y: e.clientY, t: performance.now() }];
    if (pointerTool(s) === 'pan' || e.button === 2) {
      s.pan = { x: e.clientX - s.ox, y: e.clientY - s.oy };
      updateToolCursor(s);
    } else if (!deferTouchTap(s, e)) {
      if (e.button === 0 && s.placement && canEditScene(s)) pendingPlacement = placementContext(s);
      else if (e.button === 0 || !s.placement) editAtPointer(s, e);
    }
  });
  s.board.addEventListener('pointerup', (e) => endPointer(e, true));
  s.board.addEventListener('pointercancel', (e) => endPointer(e, false));
  s.board.addEventListener('lostpointercapture', (e) => endPointer(e, false));
  s.board.addEventListener('contextmenu', (e) => e.preventDefault());
  s.board.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') cancelPointers(s);
    else openKeyboardGroupMenu(s, e);
  });
  window.addEventListener('blur', () => cancelPointers(s, partEditCopy().lostFocus));
  s.board.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      if (s.activePointer !== null || s.touch.points.size) cancelPointers(s, partEditCopy().zoomCancel);
      s.velocity = { x: 0, y: 0 };
      const r = s.board.getBoundingClientRect();
      zoom(s, Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
    },
    { passive: false },
  );
  s.board.addEventListener('pointerleave', () => {
    s.ghost = null;
    if (s.placement) updatePlacement(s);
    s.invalidate();
  });
  bindPointerMove(s, right.track);
  bindLibraryDrop(s);
}
