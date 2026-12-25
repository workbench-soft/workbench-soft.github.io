import { PARTS, type Part } from './machine.ts';
import { shapedSpec } from './machine-part-shape.ts';
import { quatFromAngle, type Quat } from './machine-space.ts';
import type { TerrainPiece } from './machine-terrain-types.ts';
import { solidsOverlap, type OverlapSolid } from './spatial/drawn-overlap.ts';
import type { OrientedBox } from './spatial/oriented-overlap.ts';
import { spatialDepth } from './spatial/spatial-catalog.ts';

/** Depth of a wall without an authored depth, as the spatial editor draws it. */
const WALL_DEPTH = 24;
/** A part resting on a floor or a ramp touches it; only a deeper overlap counts as inside. */
const TOUCH = 0.5;

const box = (center: [number, number, number], half: [number, number, number], [x, y, z, w]: Quat): OrientedBox => ({
  center: { x: center[0], y: center[1], z: center[2] },
  half: { x: half[0], y: half[1], z: half[2] },
  q: { x, y, z, w },
});

/** The box a part fills in a spatial mission, as the editor and the server judge it. */
export function partBox(part: Part): OrientedBox {
  const spec = shapedSpec(part);
  return box(
    [part.x, part.y, part.z ?? 0],
    [spec.w / 2, spec.h / 2, spatialDepth(spec) / 2],
    part.q ?? quatFromAngle(part.a),
  );
}

const solidOf = (part: Part): OverlapSolid => {
  const { mesh, sphere } = shapedSpec(part);
  return { ...partBox(part), mesh, ball: sphere };
};

/** True when two parts stand inside each other. A drawn chute keeps its channel free, and a nail goes into a part. */
export const partsOverlap = (a: Part, b: Part) =>
  !PARTS[a.kind].nail && !PARTS[b.kind].nail && solidsOverlap(solidOf(a), solidOf(b), TOUCH);

/** A rigidly translated group may retain internal contacts, but cannot overlap stationary bodies. */
export function spatialGroupClear(parts: readonly Part[], moved: ReadonlyMap<string, Part>): boolean {
  const still = parts.filter((part) => !moved.has(part.id));
  for (const part of moved.values()) {
    if (still.some((other) => partsOverlap(part, other))) return false;
  }
  return true;
}

/** True when a part posed in a spatial mission stands inside the wall in all three axes. */
export function spatialWallHit(piece: TerrainPiece, part: Part): boolean {
  const wall = box(
    [piece.x, piece.y, piece.z ?? 0],
    [piece.size.w / 2, piece.size.h / 2, (piece.size.d ?? WALL_DEPTH) / 2],
    piece.q ?? quatFromAngle(piece.a ?? 0),
  );
  return solidsOverlap(solidOf(part), wall, TOUCH);
}
