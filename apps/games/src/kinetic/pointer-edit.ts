import { dismissContextTools, restoreContextTools } from './context-tool-state.ts';
import { partEditCopy } from './part-edit-copy.ts';
import { canEditScene } from './scene-edit-guard.ts';
import type { EditorState } from './state.ts';
import { locked } from '../shared/machine-levels.ts';
import { updateToolCursor } from './tool-cursor.ts';
import { releaseVelocity } from './camera.ts';
import { world, hit } from './viewport.ts';
import { place } from './actions.ts';
import { connectPart } from './connection-actions.ts';
import { inspector } from './inspector.ts';
import { updateFeedback } from './feedback-ui.ts';
import { finishPartDrag } from './part-drag.ts';
import { beginGroupDrag, finishGroupDrag } from './group-drag.ts';
import { beginMarquee, finishMarquee } from './selection-marquee.ts';
import { beginRotationDrag } from './rotation-drag.ts';
import { finishRotationDrag } from './rotation-finish.ts';
import { beginStretchDrag, finishStretchDrag } from './part-stretch-drag.ts';
import { selectOnly, selectionCount, toggleSelection } from './selection-state.ts';
import { touchConnect } from './touch-connection.ts';
import { selectCanvasPart } from './saved-group-selection.ts';

export function finish(s: EditorState, commit: boolean, reason = partEditCopy().moveCancelled) {
  const marquee = finishMarquee(s, commit);
  if (!finishStretchDrag(s, commit) && !finishRotationDrag(s, commit, reason) && !finishGroupDrag(s, commit, reason))
    finishPartDrag(s, commit, reason);
  s.velocity = { x: 0, y: 0 };
  if (s.pan && commit && !matchMedia('(prefers-reduced-motion: reduce)').matches)
    s.velocity = releaseVelocity(s.samples, performance.now());
  s.drag = null;
  s.pan = null;
  s.turning = null;
  s.samples = [];
  updateToolCursor(s);
  if (marquee && commit) inspector(s);
  s.invalidate();
}

export function cancelPointers(s: EditorState, reason?: string) {
  const pointers = new Set(s.touch.points.keys());
  if (s.activePointer !== null) pointers.add(s.activePointer);
  s.activePointer = null;
  s.touch.clear();
  finish(s, false, reason);
  s.ghost = null;
  for (const id of pointers) if (s.board.hasPointerCapture(id)) s.board.releasePointerCapture(id);
}

export function editAtPointer(s: EditorState, e: PointerEvent) {
  if (!s.connected) return;
  const editable = canEditScene(s);
  if (editable && (beginStretchDrag(s, e) || beginRotationDrag(s, e))) return;
  const point = world(s, e);
  if (editable && s.placement) place(s, point.x, point.y);
  else if (editable && s.tool === 'link') {
    if (e.pointerType === 'touch' && touchConnect(s, point)) return;
    const item = hit(s, point.x, point.y);
    if (item) {
      selectOnly(s, item.id);
      connectPart(s, item.id);
      inspector(s);
    }
  } else {
    const item = hit(s, point.x, point.y, e.pointerType === 'touch');
    if (!item) {
      dismissContextTools(s);
      if (e.pointerType === 'touch') {
        s.pan = { x: e.clientX - s.ox, y: e.clientY - s.oy };
        updateToolCursor(s);
      } else if (editable) beginMarquee(s, e);
      return;
    }
    restoreContextTools(s);
    if (e.shiftKey || selectionCount(s) > 1) s.firstLink = '';
    if (e.shiftKey) {
      toggleSelection(s, item.id);
      inspector(s);
      return;
    }
    selectCanvasPart(s, item.id, e.altKey);
    if (selectionCount(s) > 1) {
      if (editable && !beginGroupDrag(s, item.id, point)) updateFeedback('notice', partEditCopy().groupUnavailable);
      inspector(s);
      return;
    }
    if (editable && item && !locked(item.id)) {
      const base = s.design.parts.find((p) => p.id === item.id);
      if (base) s.drag = { id: item.id, x: item.x, y: item.y, startX: point.x, startY: point.y, base: { ...base } };
    }
    inspector(s);
  }
}
