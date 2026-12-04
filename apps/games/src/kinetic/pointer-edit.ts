import type { EditorState } from './state.ts';
import { locked } from '../shared/machine-levels.ts';
import { releaseVelocity } from './camera.ts';
import { world, hit } from './viewport.ts';
import { place } from './actions.ts';
import { connectPart } from './connection-actions.ts';
import { inspector } from './inspector.ts';
import { updateFeedback } from './feedback-ui.ts';
import { placementSnap } from './placement-snap.ts';

export function finish(s: EditorState, commit: boolean, reason = 'Move cancelled.') {
  if (s.drag) {
    const part = s.current.get(s.drag.id);
    const base = s.design.parts.find((p) => p.id === s.drag?.id);
    const changed = part && (part.x !== s.drag.x || part.y !== s.drag.y);
    const sent =
      changed &&
      commit &&
      s.connected &&
      !s.running &&
      s.send({ t: 'edit', base: s.drag.base, part: { ...s.drag.base, x: part.x, y: part.y } });
    if (part && base && (!commit || (changed && !sent))) Object.assign(part, base);
    if (!commit) updateFeedback('notice', reason);
    else if (sent && part && placementSnap(s, part).target)
      updateFeedback('notice', 'Mechanical spacing aligned. Connect the parts to engage them.');
  }
  s.velocity = { x: 0, y: 0 };
  if ((s.turning || s.pan) && commit && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    s.inertia = s.pan ? 'pan' : 'orbit';
    s.velocity = releaseVelocity(s.samples, performance.now());
  }
  s.drag = null;
  s.pan = null;
  s.turning = null;
  s.samples = [];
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
  if (s.running || !s.connected) return;
  const point = world(s, e);
  if (s.placement) place(s, point.x, point.y);
  else if (s.tool === 'link') {
    const item = hit(s, point.x, point.y);
    if (item) connectPart(s, item.id);
  } else {
    const item = hit(s, point.x, point.y);
    s.selected = item?.id ?? '';
    if (item && !locked(item.id) && s.member?.role !== 'viewer') {
      const base = s.design.parts.find((p) => p.id === item.id);
      if (base) s.drag = { id: item.id, x: item.x, y: item.y, startX: point.x, startY: point.y, base: { ...base } };
    }
    inspector(s);
  }
}
