import { SPATIAL_TRANSLATE_CAPABILITY } from '../../shared/machine-translate.ts';
import { groupMoveAvailable, selectedBases } from '../group-translation.ts';
import { updateFeedback } from '../feedback-ui.ts';
import { groupActionCopy } from '../group-action-copy.ts';
import type { EditorState } from '../state.ts';
import { explainRefusal } from './commit.ts';
import { groupRefusal } from './overlap.ts';
import { BUILD_SPACE, partSolid, sceneSolids } from './solids.ts';
import type { Vec3 } from './types.ts';

/** One XYZ delta for every selected member, with no partial or legacy edit fallback. */
export function moveSpatialGroup(s: EditorState, [dx, dy, dz]: Vec3): boolean {
  const supported = s.localSend || s.revision?.editCapabilities?.includes(SPATIAL_TRANSLATE_CAPABILITY);
  if (!groupMoveAvailable(s) || !supported) {
    updateFeedback('notice', groupActionCopy().moveUnavailable);
    return false;
  }
  const bases = selectedBases(s);
  const moved = bases.map((part) => partSolid({ ...part, x: part.x + dx, y: part.y + dy, z: (part.z ?? 0) + dz }));
  const found = groupRefusal(moved, sceneSolids(s), BUILD_SPACE);
  if (found) {
    explainRefusal(s, found);
    return false;
  }
  return s.send({ t: 'translate-parts', bases, dx, dy, dz });
}
