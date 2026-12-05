import type { EditorState } from './state.ts';
import { zoom } from './viewport.ts';
import { bindPointerMove } from './pointer-move.ts';
import { bindLibraryDrop } from './library-drop-input.ts';
import { editAtPointer, finish, cancelPointers } from './pointer-edit.ts';
import { beginTouch, deferTouchTap, endTouch } from './pointer-touch.ts';
import { updatePlacement } from './placement-ui.ts';

function endPointer(s: EditorState, e: PointerEvent, commit: boolean) {
  const consumed = endTouch(s, e, commit);
  if (e.pointerId !== s.activePointer) return;
  s.activePointer = null;
  finish(s, commit && !consumed);
}

export function bindPointers(s: EditorState) {
  s.board.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch' && s.touch.points.size) return;
    if (beginTouch(s, e) || s.activePointer !== null) return;
    s.activePointer = e.pointerId;
    s.velocity = { x: 0, y: 0 };
    s.board.focus({ preventScroll: true });
    s.board.setPointerCapture(e.pointerId);
    s.samples = [{ x: e.clientX, y: e.clientY, t: performance.now() }];
    if (s.orbit && (s.tool === 'pan' || e.button === 2) && e.button !== 1) {
      s.turning = { x: e.clientX, y: e.clientY, yaw: s.yaw, pitch: s.pitch };
    } else if (s.tool === 'pan' || e.button === 1 || e.button === 2) {
      s.pan = { x: e.clientX - s.ox, y: e.clientY - s.oy };
    } else if (!deferTouchTap(s, e)) editAtPointer(s, e);
  });
  s.board.addEventListener('pointerup', (e) => endPointer(s, e, true));
  s.board.addEventListener('pointercancel', (e) => endPointer(s, e, false));
  s.board.addEventListener('lostpointercapture', (e) => endPointer(s, e, false));
  s.board.addEventListener('contextmenu', (e) => e.preventDefault());
  s.board.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') cancelPointers(s);
  });
  window.addEventListener('blur', () => cancelPointers(s, 'Move cancelled because the workshop lost focus.'));
  s.board.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      if (s.activePointer !== null || s.touch.points.size) cancelPointers(s, 'Gesture cancelled while zooming.');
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
  bindPointerMove(s);
  bindLibraryDrop(s);
}
