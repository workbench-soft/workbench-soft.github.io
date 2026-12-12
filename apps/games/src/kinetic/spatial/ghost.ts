import { placementDraft } from '../placement-draft.ts';
import type { EditorState } from '../state.ts';
import { spatialSession, type Ghost } from './session.ts';
import { spatialPlacementCandidate } from './placement-candidate.ts';
import type { Quat, Vec3 } from './types.ts';

/** A preview belongs to one placement draft and one build plane, not to the previous click. */
export function ghostContext(s: EditorState) {
  const session = spatialSession(s);
  return [s.level, placementDraft(s).generation, s.gridStep, session.gridY, session.view].join(':');
}

export function createGhost(s: EditorState, center: Vec3, q: Quat): Ghost | null {
  const { solid, reason, refusal } = spatialPlacementCandidate(s, center, q);
  return solid ? { center, q, solid, reason, refusal, context: ghostContext(s) } : null;
}

export function activeGhost(s: EditorState) {
  const session = spatialSession(s);
  if (!s.placement || session.ghost?.context !== ghostContext(s)) session.ghost = null;
  const ghost = session.ghost;
  if (!ghost) return null;
  const refreshed = createGhost(s, ghost.center, ghost.q);
  if (!refreshed) return (session.ghost = null);
  return Object.assign(ghost, refreshed);
}
