import { canPreviewPlanar } from './planar-placement-guard.ts';
import { partEditCopy } from './part-edit-copy.ts';
import { canEditScene } from './scene-edit-guard.ts';
import type { EditorState } from './state.ts';
import { updateFeedback } from './feedback-ui.ts';
import { placementSnap } from './placement-snap.ts';
import { endpointSnapCopy } from './endpoint-snap-copy.ts';
import { isPart, type Part } from '../shared/machine.ts';
import { locked } from '../shared/machine-levels.ts';
import { samePose } from '../shared/machine-edit-base.ts';
import { selectionCount } from './selection-state.ts';

function currentBase(s: EditorState) {
  const drag = s.drag;
  return drag && s.design.parts.find((part) => part.id === drag.id);
}

function canContinue(s: EditorState, base: Part | null | undefined) {
  return (
    !!s.drag &&
    !!base &&
    s.selected === base.id &&
    selectionCount(s) === 1 &&
    !locked(base.id) &&
    canEditScene(s) &&
    samePose(s.drag.base, base)
  );
}

export function movePartDrag(s: EditorState, point: { x: number; y: number }) {
  if (!s.drag || !canEditScene(s) || !Number.isFinite(point.x) || !Number.isFinite(point.y)) return;
  const part = s.current.get(s.drag.id);
  if (!part) return;
  const target = { x: s.drag.x + point.x - s.drag.startX, y: s.drag.y + point.y - s.drag.startY };
  const snap = placementSnap(s, { ...part, ...target });
  const next = { ...part, x: snap.x, y: snap.y };
  if (isPart(next) && canPreviewPlanar(s, [next])) Object.assign(part, { x: next.x, y: next.y });
}

function restoreBase(s: EditorState, id: string, base: Part | null | undefined) {
  if (base) s.current.set(id, { ...base });
  else s.current.delete(id);
}

export function finishPartDrag(s: EditorState, commit: boolean, reason: string) {
  const drag = s.drag;
  if (!drag) return;
  const part = s.current.get(drag.id);
  const base = currentBase(s);
  const changed = part && (part.x !== drag.x || part.y !== drag.y);
  if (!commit || !canContinue(s, base)) {
    restoreBase(s, drag.id, base);
    updateFeedback('notice', commit ? partEditCopy().moveChanged : reason);
    return;
  }
  if (!changed || !part) return;
  const next = { ...drag.base, x: part.x, y: part.y };
  if (!isPart(next)) {
    restoreBase(s, drag.id, base);
    updateFeedback('notice', partEditCopy().moveBounds);
    return;
  }
  if (
    !canPreviewPlanar(s, [next]) ||
    samePose(drag.base, next) ||
    !s.send({ t: 'edit', base: drag.base, part: next })
  ) {
    restoreBase(s, drag.id, base);
    return;
  }
  const snapped = placementSnap(s, part);
  if (snapped.type === 'endpoint') updateFeedback('notice', endpointSnapCopy().joined);
  else if (snapped.target) updateFeedback('notice', partEditCopy().spacing);
}

// Full snapshots already replaced the preview; cancellation must not restore stale poses.
export function restorePartDrag(s: EditorState, previous: Part | undefined | null, replaced: boolean) {
  if (!s.drag) return;
  if (
    !replaced &&
    previous?.id === s.drag.id &&
    isPart(previous) &&
    canContinue(s, currentBase(s)) &&
    canPreviewPlanar(s, [previous])
  ) {
    s.current.set(previous.id, previous);
    return;
  }
  s.drag = null;
  updateFeedback('notice', partEditCopy().moveShared);
}
