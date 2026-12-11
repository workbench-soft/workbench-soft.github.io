import { SPATIAL_TRANSLATE_CAPABILITY } from '../../shared/machine-translate.ts';
import { groupMoveAvailable, selectedBases, unchangedBases } from '../group-translation.ts';
import type { Part } from '../../shared/machine.ts';
import { updateFeedback } from '../feedback-ui.ts';
import { groupActionCopy } from '../group-action-copy.ts';
import type { EditorState } from '../state.ts';
import { explainRefusal } from './commit.ts';
import { groupRefusal } from './overlap.ts';
import { BUILD_SPACE, partSolid, sceneSolids } from './solids.ts';
import type { Vec3 } from './types.ts';

export function canMoveSpatialGroup(s: EditorState): boolean {
  const supported = s.localSend || s.revision?.editCapabilities?.includes(SPATIAL_TRANSLATE_CAPABILITY);
  return s.design.space === 'spatial' && groupMoveAvailable(s) && !!supported;
}

export function translatedPart(part: Part, [dx, dy, dz]: Vec3): Part {
  return { ...part, x: part.x + dx, y: part.y + dy, ...(dz ? { z: (part.z ?? 0) + dz } : {}) };
}

/** One XYZ delta for every captured member, with no partial or legacy edit fallback. */
export function sendSpatialGroup(s: EditorState, bases: Part[], delta: Vec3): boolean {
  if (!canMoveSpatialGroup(s) || !unchangedBases(s, bases)) {
    updateFeedback('notice', groupActionCopy().moveUnavailable);
    return false;
  }
  if (!bases.length || !delta.every(Number.isFinite) || !delta.some(Boolean)) return false;
  const moved = bases.map((part) => partSolid(translatedPart(part, delta)));
  const found = groupRefusal(moved, sceneSolids(s), BUILD_SPACE);
  if (found) {
    explainRefusal(s, found);
    return false;
  }
  const [dx, dy, dz] = delta;
  return s.send({ t: 'translate-parts', bases, dx, dy, dz });
}

export function moveSpatialGroup(s: EditorState, delta: Vec3): boolean {
  return sendSpatialGroup(s, selectedBases(s), delta);
}
