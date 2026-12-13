import { partEditCopy } from './part-edit-copy.ts';
import type { EditorState } from './state.ts';
import { editAtPointer, finish } from './pointer-edit.ts';
import { placementContext, placementUnchanged } from './placement-context.ts';
import { updateFeedback } from './feedback-ui.ts';

const placements = new WeakMap<EditorState, string>();

function point(s: EditorState, e: PointerEvent) {
  const rect = s.board.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

export function beginTouch(s: EditorState, e: PointerEvent) {
  if (e.pointerType !== 'touch') return false;
  if (s.activePointer !== null && !s.touch.points.has(s.activePointer)) return true;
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
  if (s.placement) placements.set(s, placementContext(s));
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
  if (!s.touch.points.has(e.pointerId)) return true;
  s.touch.move(e.pointerId, point(s, e));
  if (
    !s.touch.consumed &&
    s.touch.tap &&
    commit &&
    s.touch.tap.mode === (s.placement ?? s.tool) &&
    s.board.ownerDocument.elementFromPoint(e.clientX, e.clientY) === s.board
  ) {
    if (!s.placement || placementUnchanged(s, placements.get(s))) editAtPointer(s, e);
    else updateFeedback('notice', partEditCopy().placementCancelled);
  }
  placements.delete(s);
  const consumed = s.touch.consumed;
  s.touch.end(e.pointerId, s);
  return consumed;
}
