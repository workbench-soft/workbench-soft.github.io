import { quatFromAngle } from './machine-space.ts';
import type { TerrainPiece } from './machine-terrain-types.ts';
import { add, sub, turn, type V3 } from './machine-tunnel-frame.ts';

/** Shortest block a brick wall comes apart into, in px. */
export const BRICK_BLOCK = 48;
type Axis = 0 | 1 | 2;

/** Only straight brick and wood walls break. Doors, ramps, curves and other materials stay whole. */
export const breakableWall = ({ shape, material, door }: TerrainPiece) =>
  shape === 'box' && !door && (material === 'brick' || material === 'wood');

const sides = ({ size }: TerrainPiece): V3 => [size.w, size.h, size.d ?? 0];
const quat = (piece: TerrainPiece) => piece.q ?? quatFromAngle(piece.a ?? 0);
const centre = (piece: TerrainPiece): V3 => [piece.x, piece.y, piece.z ?? 0];
const longest = (piece: TerrainPiece): Axis => {
  const [w, h, d] = sides(piece);
  return w >= h && w >= d ? 0 : h >= d ? 1 : 2;
};

// Brick comes apart in blocks along its longest side. A wooden wall is one block.
const blockCount = (piece: TerrainPiece) =>
  piece.material === 'brick' ? Math.max(1, Math.floor(sides(piece)[longest(piece)] / BRICK_BLOCK)) : 1;

/** The run of blocks `from`..`to` (exclusive) as a wall piece of its own. */
function span(piece: TerrainPiece, from: number, to: number): TerrainPiece {
  const axis = longest(piece);
  const length = sides(piece)[axis];
  const step = length / blockCount(piece);
  const local = [0, 0, 0].map((_, i) => (i === axis ? ((from + to) * step - length) / 2 : 0)) as unknown as V3;
  const [x, y, z] = add(centre(piece), turn(quat(piece), local));
  const size = { ...piece.size, [(['w', 'h', 'd'] as const)[axis]]: (to - from) * step };
  return { ...piece, id: `${piece.id}#${from}`, x, y, ...(piece.z === undefined && !z ? {} : { z }), size };
}

/** Blocks of a wall that lie within `radius` px of a point, with their distance. */
export function blocksNear(piece: TerrainPiece, point: V3, radius: number): { id: string; distance: number }[] {
  const [x, y, z, w] = quat(piece);
  return Array.from({ length: blockCount(piece) }, (_, i) => {
    const block = span(piece, i, i + 1);
    const local = turn([-x, -y, -z, w], sub(point, centre(block)));
    const half = sides(block);
    // A wall without a depth runs through the whole world, so depth never keeps a blast away.
    const gaps = local.map((v, k) => (k === 2 && !half[2] ? 0 : Math.max(0, Math.abs(v) - half[k]! / 2)));
    return { id: block.id, distance: Math.hypot(...gaps) };
  }).filter(({ distance }) => distance < radius);
}

/** What still stands of a wall: the piece itself, or one piece per unbroken run of blocks. */
export function standingWall(piece: TerrainPiece, broken: (id: string) => boolean): TerrainPiece[] {
  if (!breakableWall(piece)) return [piece];
  const count = blockCount(piece);
  const gone = Array.from({ length: count }, (_, i) => broken(`${piece.id}#${i}`));
  if (!gone.includes(true)) return [piece];
  const left: TerrainPiece[] = [];
  for (let i = 0; i < count; i++) {
    if (gone[i]) continue;
    const from = i;
    while (i + 1 < count && !gone[i + 1]) i++;
    left.push(span(piece, from, i + 1));
  }
  return left;
}
