import { getLevel } from '../../shared/machine-levels.ts';
import { resolveTerrain } from '../../shared/machine-terrain-resolve.ts';
import type { TerrainView } from '../gpu-terrain.ts';
import { doorPosition } from '../../shared/machine-terrain-door-pose.ts';
import { brokenWalls } from '../run-marks.ts';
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

/** Live terrain boxes shared by the cutaway and projected circuit labels. */
export function spatialTerrainSolids(s: Pick<EditorState, 'level' | 'signals'>) {
  const level = getLevel(s.level);
  if (!level) return [];
  return resolveTerrain(level).terrain.map((piece) => {
    const wall = wallSolid(piece);
    if (piece.door) wall.center = doorPosition(piece, s.signals.has(piece.door.signalFrom) ? 1 : 0);
    return wall;
  });
}

/** The complete terrain input for one spatial frame, including the live door poses. */
export function spatialTerrainView(
  s: Pick<EditorState, 'level' | 'signals'> & { phase?: EditorState['phase'] },
  eye: Vec3,
  focus: Solid | null,
): TerrainView {
  const walls = focus ? spatialTerrainSolids(s) : [];
  const ids = focus ? occluders(eye, focus.center, walls, new Set()) : [];
  const cut = { ids: new Set(ids), opacity: CUT_OPACITY };
  return { level: s.level, signals: s.signals, brokenWalls: brokenWalls(s), terrainCut: cut };
}
