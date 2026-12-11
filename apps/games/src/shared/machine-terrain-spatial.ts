import { PARTS, type Part } from './machine.ts';
import { shapedSpec } from './machine-part-shape.ts';
import { quatFromAngle, type Quat } from './machine-space.ts';
import type { TerrainPiece } from './machine-terrain-types.ts';
import { boxesOverlap, type OrientedBox } from './spatial/oriented-overlap.ts';

/** Depth of a non-sphere part and of a wall without an authored depth, as the spatial editor draws them. */
const BODY_DEPTH = 15;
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
    [spec.w / 2, spec.h / 2, (PARTS[part.kind].sphere ? spec.w : BODY_DEPTH) / 2],
    part.q ?? quatFromAngle(part.a),
  );
}

/** A rigidly translated group may retain internal contacts, but cannot overlap stationary bodies. */
export function spatialGroupClear(parts: readonly Part[], moved: ReadonlyMap<string, Part>): boolean {
  const still = parts.filter((part) => !moved.has(part.id)).map(partBox);
  for (const part of moved.values()) {
    const candidate = partBox(part);
    if (still.some((other) => boxesOverlap(candidate, other, TOUCH))) return false;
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
  return boxesOverlap(partBox(part), wall, TOUCH);
}
