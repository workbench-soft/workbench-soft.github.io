import { quatFromAngle } from './machine-space.ts';
import type { TerrainPiece } from './machine-terrain-types.ts';
import { turn, type V3 } from './machine-tunnel-frame.ts';

/**
 * Where an A11 door stands, in px, when it is `open` of the way along its own `-y` axis by its
 * height. A planar door turns by `a`, a spatial one by `q`; both slide the same way.
 */
export function doorPosition(door: TerrainPiece, open: number): V3 {
  const [dx, dy, dz] = turn(door.q ?? quatFromAngle(door.a ?? 0), [0, -door.size.h * open, 0]);
  return [door.x + dx, door.y + dy, (door.z ?? 0) + dz];
}
