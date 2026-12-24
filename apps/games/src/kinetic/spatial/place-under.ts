import type { Ray } from 'three';
import { drawsPath } from '../drawn-path-draft.ts';
import type { EditorState } from '../state.ts';
import { addChutePoint } from './chute-draw.ts';
import { placeSpatial } from './commit.ts';
import { updateGhost } from './pick.ts';

/** A press with a library part chosen: the next point of a drawn chute, or the part itself. */
export function placeUnder(s: EditorState, ray: Ray) {
  if (drawsPath(s)) return addChutePoint(s, ray);
  const ghost = updateGhost(s, ray);
  if (ghost) placeSpatial(s, ghost.center, ghost.q);
}
