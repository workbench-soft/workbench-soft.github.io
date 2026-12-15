import { canPreviewPlanar } from './planar-placement-guard.ts';
import type { EditorState } from './state.ts';
import { isPart, type Part } from '../shared/machine.ts';
import { partLength, snapSize } from '../shared/machine-part-shape.ts';
import { fill } from './i18n/define.ts';
import { shapeCopy } from './genre-shape-copy.ts';
import { updateFeedback } from './feedback-ui.ts';
import { canEditScene } from './scene-edit-guard.ts';
import { partEnds, stretchDirection, stretchHandles, STRETCH_TARGET_RADIUS } from './part-stretch-handle.ts';

type Point = { x: number; y: number };
type StretchDrag = { base: Part; anchor: Point; dir: Point; size: number };
const drags = new WeakMap<EditorState, StretchDrag>();

export const stretching = (s: EditorState) => drags.has(s);

/** Starts a stretch when the pointer lands on an end handle of the selected part. */
export function beginStretchDrag(s: EditorState, event: { clientX: number; clientY: number }) {
  const rect = s.board.getBoundingClientRect();
  const handle = stretchHandles(s).find(
    (item) =>
      Math.hypot(event.clientX - rect.left - item.x, event.clientY - rect.top - item.y) <= STRETCH_TARGET_RADIUS,
  );
  const base = handle && s.design.parts.find((part) => part.id === s.selected);
  if (!handle || !base) return false;
  const ends = partEnds(base);
  const axis = stretchDirection(base);
  drags.set(s, {
    base: { ...base },
    anchor: handle.end === 1 ? ends[0] : ends[1],
    dir: { x: axis.x * handle.end, y: axis.y * handle.end },
    size: partLength(base) ?? 0,
  });
  s.firstLink = '';
  s.invalidate();
  return true;
}

/** The part a stretch to this pointer would produce: the far end stays put. */
export function stretchedPart(base: Part, anchor: Point, dir: Point, point: Point): Part {
  const size = snapSize((point.x - anchor.x) * dir.x + (point.y - anchor.y) * dir.y);
  return { ...base, size, x: anchor.x + (dir.x * size) / 2, y: anchor.y + (dir.y * size) / 2 };
}

export function moveStretchDrag(s: EditorState, point: Point) {
  const drag = drags.get(s);
  if (!drag) return false;
  if (!canEditScene(s) || !Number.isFinite(point.x) || !Number.isFinite(point.y)) {
    finishStretchDrag(s, false);
    return true;
  }
  const next = stretchedPart(drag.base, drag.anchor, drag.dir, point);
  if (!isPart(next) || !canPreviewPlanar(s, [next])) return true;
  if (next.size !== drag.size) updateFeedback('notice', fill(shapeCopy().resized, { length: next.size ?? 0 }));
  drag.size = next.size ?? drag.size;
  s.current.set(next.id, next);
  return true;
}

export function finishStretchDrag(s: EditorState, commit: boolean) {
  const drag = drags.get(s);
  if (!drag) return false;
  drags.delete(s);
  const preview = s.current.get(drag.base.id);
  const changed = commit && preview && preview.size !== undefined && preview.size !== partLength(drag.base);
  const sent =
    changed &&
    canEditScene(s) &&
    canPreviewPlanar(s, [preview]) &&
    s.send({ t: 'edit', part: { ...preview }, base: drag.base });
  if (!sent) {
    const pose = s.targets.get(drag.base.id) ?? s.design.parts.find((part) => part.id === drag.base.id);
    if (pose) s.current.set(drag.base.id, { ...pose });
  }
  const copy = shapeCopy();
  if (sent) updateFeedback('notice', fill(copy.applied, { length: preview.size ?? 0 }));
  else if (changed) updateFeedback('notice', copy.notSent);
  else if (!commit) updateFeedback('notice', copy.cancelled);
  s.invalidate();
  return true;
}
