import { WORLD, type Part } from '../../shared/machine.ts';
import { shapedSpec } from '../../shared/machine-part-shape.ts';
import { getLevel } from '../../shared/machine-levels.ts';
import { quatFromAngle, SPATIAL_DEPTH } from '../../shared/machine-space.ts';
import { resolveTerrain } from '../../shared/machine-terrain-resolve.ts';
import type { TerrainPiece } from '../../shared/machine-terrain-types.ts';
import { spatialDepth } from '../../shared/spatial/spatial-catalog.ts';
import type { EditorState } from '../state.ts';
import type { Space } from './overlap.ts';
import type { Solid } from './solid.ts';

/** The build space of a spatial mission: the planar world bounds, ±SPATIAL_DEPTH in depth. */
export const BUILD_SPACE: Space = { min: [-WORLD, -WORLD, -SPATIAL_DEPTH], max: [WORLD, WORLD, SPATIAL_DEPTH] };
/** Walls without an authored depth stand this thick, as the W17 tunnel compiler does. */
const WALL_DEPTH = 24;

/** A part as an oriented box, sized like its drawn model until S3D03 gives each kind its own shape. */
export function partSolid(part: Part): Solid {
  const spec = shapedSpec(part);
  return {
    id: part.id,
    center: [part.x, part.y, part.z ?? 0],
    half: [spec.w / 2, spec.h / 2, spatialDepth(spec) / 2],
    q: part.q ?? quatFromAngle(part.a),
    mesh: spec.mesh,
    ball: spec.sphere,
    nail: spec.nail,
  };
}

export function wallSolid(piece: TerrainPiece): Solid {
  return {
    id: piece.id,
    center: [piece.x, piece.y, piece.z ?? 0],
    half: [piece.size.w / 2, piece.size.h / 2, (piece.size.d ?? WALL_DEPTH) / 2],
    q: piece.q ?? quatFromAngle(piece.a ?? 0),
    wall: true,
  };
}

/** Every body a placement can hit: the parts as they stand now, then the mission's walls. */
export function sceneSolids(s: Pick<EditorState, 'design' | 'level'>, skip?: string): Solid[] {
  const parts = s.design.parts.filter((part) => part.id !== skip).map(partSolid);
  const level = getLevel(s.level);
  return level ? [...parts, ...resolveTerrain(level).terrain.map(wallSolid)] : parts;
}
