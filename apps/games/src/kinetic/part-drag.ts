import { canEditScene } from './scene-edit-guard.ts';
import type { EditorState } from './state.ts';
import { updateFeedback } from './feedback-ui.ts';
import { placementSnap } from './placement-snap.ts';

export function movePartDrag(s: EditorState, point: { x: number; y: number }) {
  if (!s.drag || !canEditScene(s)) return;
  const part = s.current.get(s.drag.id);
  if (!part) return;
  const target = { x: s.drag.x + point.x - s.drag.startX, y: s.drag.y + point.y - s.drag.startY };
  const snap = placementSnap(s, { ...part, ...target });
  Object.assign(part, { x: snap.x, y: snap.y });
}

export function finishPartDrag(s: EditorState, commit: boolean, reason: string) {
  if (!s.drag) return;
  const part = s.current.get(s.drag.id);
  const base = s.design.parts.find((p) => p.id === s.drag?.id);
  const changed = part && (part.x !== s.drag.x || part.y !== s.drag.y);
  const sent =
    changed &&
    commit &&
    canEditScene(s) &&
    s.send({ t: 'edit', base: s.drag.base, part: { ...s.drag.base, x: part.x, y: part.y } });
  if (part && base && (!commit || (changed && !sent))) Object.assign(part, base);
  if (!commit) updateFeedback('notice', reason);
  else if (sent && part && placementSnap(s, part).target)
    updateFeedback('notice', 'Mechanical spacing aligned. Connect the parts to engage them.');
}
