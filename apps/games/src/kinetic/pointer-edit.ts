import { canEditScene } from './scene-edit-guard.ts';
import type { EditorState } from './state.ts';
import { locked } from '../shared/machine-levels.ts';
import { releaseSpeed } from '@workbench-soft/view-rotation';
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
import { selectOnly, selectionCount, toggleSelection } from './selection-state.ts';
import { selectCanvasPart } from './saved-group-selection.ts';

export function finish(s: EditorState, commit: boolean, reason = 'Move cancelled.') {
  const marquee = finishMarquee(s, commit);
  if (!finishRotationDrag(s, commit, reason) && !finishGroupDrag(s, commit, reason)) finishPartDrag(s, commit, reason);
  s.velocity = { x: 0, y: 0 };
  if ((s.turning || s.pan) && commit && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    s.inertia = s.pan ? 'pan' : 'orbit';
    const now = performance.now();
    if (s.pan) s.velocity = releaseVelocity(s.samples, now);
    else {
      const { vx, vy } = releaseSpeed(s.samples, now);
      s.velocity = { x: vx, y: vy };
    }
  }
  s.drag = null;
  s.pan = null;
  s.turning = null;
  s.samples = [];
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
  if (editable && beginRotationDrag(s, e)) return;
  const point = world(s, e);
  if (editable && s.placement) place(s, point.x, point.y);
  else if (editable && s.tool === 'link') {
    const item = hit(s, point.x, point.y);
    if (item) {
      selectOnly(s, item.id);
      connectPart(s, item.id);
      inspector(s);
    }
  } else {
    const item = hit(s, point.x, point.y);
    if (!item) return editable ? beginMarquee(s, e) : undefined;
    if (e.shiftKey || selectionCount(s) > 1) s.firstLink = '';
    if (e.shiftKey) {
      toggleSelection(s, item.id);
      inspector(s);
      return;
    }
    selectCanvasPart(s, item.id, e.altKey);
    if (selectionCount(s) > 1) {
      if (editable && !beginGroupDrag(s, item.id, point))
        updateFeedback('notice', 'Group movement is unavailable. Reset the simulation or reconnect to edit.');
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
