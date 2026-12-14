import { partEditCopy } from './part-edit-copy.ts';
import type { EditorState } from './state.ts';
import { editAtPointer, finish } from './pointer-edit.ts';
import { placementContext, placementUnchanged } from './placement-context.ts';
import { updateFeedback } from './feedback-ui.ts';
import { world } from './viewport.ts';
import { updatePlacement } from './placement-ui.ts';
import { placementTextCopy } from './placement-text-copy.ts';
import { movePartDrag } from './part-drag.ts';

// Pointer Events own canvas gestures. Cancel the legacy movement default so
// Chromium does not swallow the first native control click after a canvas drag.
export function bindBoardTouchDefaults(board: HTMLCanvasElement) {
  board.addEventListener(
    'touchmove',
    (event) => {
      if (event.cancelable) event.preventDefault();
    },
    { passive: false },
  );
}

const placements = new WeakMap<EditorState, { pointer: number; context: string }>();

function point(s: EditorState, e: PointerEvent) {
  const rect = s.board.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

export function beginTouch(s: EditorState, e: PointerEvent) {
  if (e.pointerType !== 'touch') return false;
  if (s.activePointer !== null && !s.touch.points.has(s.activePointer)) return true;
  if (!s.touch.points.size) placements.delete(s);
  if (!s.touch.add(e.pointerId, point(s, e), s)) return true;
  s.board.setPointerCapture(e.pointerId);
  if (!s.touch.consumed) return false;
  finish(s, false, partEditCopy().twoFinger);
  s.activePointer = null;
  s.ghost = null;
  return true;
}

export function deferTouchTap(s: EditorState, e: PointerEvent) {
  if (e.pointerType !== 'touch' || (!s.placement && s.tool !== 'link')) return false;
  s.touch.tap = { point: point(s, e), mode: s.placement ?? s.tool };
  if (s.placement) {
    placements.set(s, { pointer: e.pointerId, context: placementContext(s) });
    s.ghost = world(s, e);
    updatePlacement(s);
    s.invalidate();
  }
  return true;
}

export function moveTouch(s: EditorState, e: PointerEvent) {
  if (e.pointerType !== 'touch') return false;
  if (!s.touch.points.has(e.pointerId)) return true;
  const view = s.touch.move(e.pointerId, point(s, e));
  if (view) {
    Object.assign(s, view);
    s.invalidate();
  }
  return s.touch.consumed;
}

export function endTouch(s: EditorState, e: PointerEvent, commit: boolean) {
  if (e.pointerType !== 'touch') return false;
  const previous = s.touch.points.get(e.pointerId);
  if (!previous) return true;
  const release = point(s, e);
  s.touch.move(e.pointerId, release);
  const placement = placements.get(s);
  const placing = !!s.placement && placement?.pointer === e.pointerId;
  const tapping = s.touch.tap?.mode === (s.placement ?? s.tool);
  const onBoard =
    commit &&
    (placing || tapping || !!s.drag) &&
    s.board.ownerDocument.elementFromPoint(e.clientX, e.clientY) === s.board;
  // A selected part follows one finger until release; a link remains a tap.
  if (!s.touch.consumed && (placing || tapping) && onBoard) {
    if (!s.placement || (placing && placement && placementUnchanged(s, placement.context))) editAtPointer(s, e);
    else updateFeedback('notice', partEditCopy().placementCancelled);
  }
  if (placing && !s.touch.consumed && !onBoard) {
    s.ghost = null;
    if (commit) updateFeedback('notice', placementTextCopy().outside);
    updatePlacement(s);
  }
  // Capture keeps events on the canvas even when the finger lands on a control.
  // A final native release may also arrive without a final pointermove.
  if (s.drag && !s.touch.consumed && onBoard && (release.x !== previous.x || release.y !== previous.y))
    movePartDrag(s, world(s, e));
  const consumed = s.touch.consumed || (!!s.drag && commit && !onBoard);
  placements.delete(s);
  s.touch.end(e.pointerId, s);
  return consumed;
}
