import { canPreviewPlanar } from './planar-placement-guard.ts';
import type { Part } from '../shared/machine.ts';
import type { EditorState } from './state.ts';
import { groupDelta, groupMoveAvailable, selectedBases, unchangedBases } from './group-translation.ts';
import { placementSnap } from './placement-snap.ts';
import { updateFeedback } from './feedback-ui.ts';
import { groupActionCopy } from './group-action-copy.ts';

type GroupDrag = { bases: Part[]; dx: number; dy: number };
const drags = new WeakMap<EditorState, GroupDrag>();

function groupParts(drag: GroupDrag) {
  return drag.bases.map((base) => ({ ...base, x: base.x + drag.dx, y: base.y + drag.dy }));
}

function preview(s: EditorState, drag: GroupDrag) {
  for (const part of groupParts(drag)) s.current.set(part.id, part);
}

export function beginGroupDrag(s: EditorState, id: string, point: { x: number; y: number }) {
  if (!groupMoveAvailable(s)) return false;
  const bases = selectedBases(s);
  const base = bases.find((part) => part.id === id);
  if (!base) return false;
  s.drag = { id, x: base.x, y: base.y, startX: point.x, startY: point.y, base: { ...base } };
  drags.set(s, { bases, dx: 0, dy: 0 });
  return true;
}

export function moveGroupDrag(s: EditorState, point: { x: number; y: number }): boolean {
  const group = drags.get(s);
  if (!group || !s.drag) return false;
  const { base, startX, startY } = s.drag;
  const target = { ...base, x: base.x + point.x - startX, y: base.y + point.y - startY };
  const snap = placementSnap(s, target);
  const next = { ...group, ...groupDelta(group.bases, snap.x - base.x, snap.y - base.y) };
  if (!canPreviewPlanar(s, groupParts(next))) return true;
  Object.assign(group, next);
  preview(s, group);
  return true;
}

export function finishGroupDrag(s: EditorState, commit: boolean, reason: string): boolean {
  const group = drags.get(s);
  if (!group) return false;
  drags.delete(s);
  const changed = !!(group.dx || group.dy);
  const sent =
    changed &&
    commit &&
    groupMoveAvailable(s) &&
    unchangedBases(s, group.bases) &&
    canPreviewPlanar(s, groupParts(group)) &&
    s.send({ t: 'translate-parts', ...group });
  if (!commit || (changed && !sent)) {
    for (const base of group.bases) {
      const current = s.design.parts.find((part) => part.id === base.id);
      if (current) s.current.set(current.id, { ...current });
      else s.current.delete(base.id);
    }
  }
  if (!commit) updateFeedback('notice', reason);
  return true;
}

// Called only after authoritative live poses have replaced the previous preview.
export function restoreGroupDrag(s: EditorState, replaced: boolean): boolean {
  const group = drags.get(s);
  if (!group) return false;
  if (!replaced && groupMoveAvailable(s) && unchangedBases(s, group.bases) && canPreviewPlanar(s, groupParts(group))) {
    preview(s, group);
  }
  else {
    drags.delete(s);
    s.drag = null;
    updateFeedback('notice', groupActionCopy().moveCancelled);
  }
  return true;
}
