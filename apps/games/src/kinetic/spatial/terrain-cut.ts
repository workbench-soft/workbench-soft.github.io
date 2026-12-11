import { getLevel } from '../../shared/machine-levels.ts';
import { resolveTerrain } from '../../shared/machine-terrain-resolve.ts';
import { cutTerrain } from '../gpu-terrain.ts';
import type { EditorState } from '../state.ts';
import { CUT_OPACITY, occluders } from './depth-cues.ts';
import type { Solid } from './solid.ts';
import { partSolid, wallSolid } from './solids.ts';
import type { Vec3 } from './types.ts';

/** During a run the cut follows the first goal ball, so a ball in a tunnel stays in sight. */
export function runningFocus(s: EditorState): Solid | null {
  if (!s.running) return null;
  const id = getLevel(s.level)?.goals[0]?.id;
  const ball = id === undefined ? undefined : s.current.get(id);
  return ball ? partSolid(ball) : null;
}

/** Walls between the eye and the focus turn see-through, like the parts the S3D05 cut skips. */
export function cutWalls(s: EditorState, eye: Vec3, focus: Solid | null) {
  if (!s.scene) return;
  const level = getLevel(s.level);
  const walls = level && focus ? resolveTerrain(level).terrain.map(wallSolid) : [];
  const ids = focus ? occluders(eye, focus.center, walls, new Set()) : [];
  cutTerrain(s.scene.scene, new Set(ids), CUT_OPACITY);
}
