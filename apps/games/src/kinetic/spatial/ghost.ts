import { placementDraft } from '../placement-draft.ts';
import type { EditorState } from '../state.ts';
import { spatialSession } from './session.ts';

/** A preview belongs to one placement draft and one build plane, not to the previous click. */
export function ghostContext(s: EditorState) {
  const session = spatialSession(s);
  return [s.level, placementDraft(s).generation, s.gridStep, session.gridY, session.view].join(':');
}

export function activeGhost(s: EditorState) {
  const session = spatialSession(s);
  if (!s.placement || session.ghost?.context !== ghostContext(s)) session.ghost = null;
  return session.ghost;
}
