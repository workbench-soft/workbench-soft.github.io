import { explainRefusal } from './commit.ts';
import { groupRefusal } from './overlap.ts';
import { BUILD_SPACE, partSolid, sceneSolids } from './solids.ts';
import type { Part } from '../../shared/machine.ts';
import { selectedBases } from '../group-translation.ts';
import { groupActionCopy } from '../group-action-copy.ts';
import { updateFeedback } from '../feedback-ui.ts';
import { selectionVersion } from '../selection-state.ts';
import type { EditorState } from '../state.ts';
import { centerOf } from './drag.ts';
import { canMoveSpatialGroup, sendSpatialGroup, translatedPart } from './group-move.ts';
import { spatialSession, type Drag } from './session.ts';
import type { SpatialView, Vec3 } from './types.ts';

export type SpatialGroupDrag = {
  bases: Part[];
  delta: Vec3;
  level: number;
  revision: number | undefined;
  selection: number;
  view: SpatialView;
};

type MoveDrag = Extract<Drag, { mode: 'move' | 'height' }>;

export function captureSpatialGroup(s: EditorState, drag: MoveDrag): MoveDrag | null {
  if (!canMoveSpatialGroup(s)) {
    updateFeedback('notice', groupActionCopy().moveUnavailable);
    return null;
  }
  const group: SpatialGroupDrag = {
    bases: selectedBases(s),
    delta: [0, 0, 0],
    level: s.level,
    revision: s.revision?.rev,
    selection: selectionVersion(s),
    view: spatialSession(s).view,
  };
  return group.bases.length > 1 ? { ...drag, group } : null;
}

function valid(s: EditorState, group: SpatialGroupDrag): boolean {
  return (
    canMoveSpatialGroup(s) &&
    s.level === group.level &&
    s.revision?.rev === group.revision &&
    selectionVersion(s) === group.selection &&
    spatialSession(s).view === group.view
  );
}

function cancel(s: EditorState) {
  spatialSession(s).drag = null;
  updateFeedback('notice', groupActionCopy().moveCancelled);
}

export function previewSpatialGroup(s: EditorState, drag: MoveDrag, next: Part): boolean {
  const group = drag.group;
  if (!group) return false;
  if (!valid(s, group)) {
    cancel(s);
    return true;
  }
  const [x, y, z] = centerOf(next);
  const [bx, by, bz] = centerOf(drag.base);
  const delta: Vec3 = [x - bx, y - by, z - bz];
  const found = groupRefusal(
    group.bases.map((part) => partSolid(translatedPart(part, delta))),
    sceneSolids(s),
    BUILD_SPACE,
  );
  if (found) {
    explainRefusal(s, found);
    return true;
  }
  group.delta = delta;
  return true;
}

/** The preview never writes to current or targets; fresh room poses remain authoritative. */
export function spatialPreviewParts(s: EditorState): Iterable<Part> {
  const drag = spatialSession(s).drag;
  const group = drag && 'group' in drag ? drag.group : undefined;
  if (!group) return s.current.values();
  if (!valid(s, group)) {
    cancel(s);
    return s.current.values();
  }
  const moved = new Map(group.bases.map((part) => [part.id, translatedPart(part, group.delta)]));
  return [...s.current.values()].map((part) => moved.get(part.id) ?? part);
}

export function finishSpatialGroup(s: EditorState, group: SpatialGroupDrag, commit: boolean): boolean {
  if (!group.delta.some(Boolean)) return false;
  if (!commit || !valid(s, group)) {
    updateFeedback('notice', groupActionCopy().moveCancelled);
    return false;
  }
  return sendSpatialGroup(s, group.bases, group.delta);
}
