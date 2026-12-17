import type { EditorState } from '../state.ts';
import { placementPreview } from '../placement-preview.ts';
import { readSaveStatus } from '../save-status-state.ts';
import { refusal } from './overlap.ts';
import { BUILD_SPACE, partSolid, sceneSolids } from './solids.ts';
import { partQuat, type Quat, type Vec3 } from './types.ts';

/** Resolve the same part, readiness and collision result for the ghost and the actual command. */
export function spatialPlacementCandidate(s: EditorState, center: Vec3, q: Quat) {
  const preview = placementPreview(s, { x: center[0], y: center[1], z: center[2], q: partQuat(q) }, readSaveStatus(s));
  const part = preview.part;
  if (!part) return { part, solid: null, reason: preview.reason, refusal: null };
  const solid = partSolid(part);
  const others = sceneSolids(s, part.id).filter((other) => !preview.seated || !other.wall);
  return { part, solid, reason: preview.reason, refusal: refusal(solid, others, BUILD_SPACE) };
}
