import type { Goal } from '../machine-level-types.ts';
import type { Pose, TerrainPiece, TunnelPreset } from '../machine-terrain-types.ts';
import type { Kind, Part } from '../machine.ts';
import { cup, FLOOR_Y, piece, pocket, slab } from '../spatial-missions/geometry.ts';

// Shapes of the CH05 spatial missions, in the physics frame: x right, y down, z toward the camera.
const HOLE = 38;

/** A tunnel 80 px wide and deep with 12 px walls through the given centre points. */
export const tube = (id: string, points: readonly (readonly [number, number, number])[], extra = {}): TunnelPreset => ({
  id,
  inner: { w: 80, h: 80 },
  wall: 12,
  path: points.map(([x, y, z]): Pose => ({ x, y, z })),
  ...extra,
});

/** A floor from x 0 to 960 and z -400 to 400, open around two cups at the same x. */
export function floorTwo(hx: number, back: number, front: number): TerrainPiece[] {
  const y = FLOOR_Y + 10;
  const strip = (id: string, from: number, to: number) => slab(id, hx, y, (from + to) / 2, 2 * HOLE, 20, to - from);
  return [
    slab('floor-left', (hx - HOLE) / 2, y, 0, hx - HOLE, 20, 800),
    slab('floor-right', (hx + HOLE + 960) / 2, y, 0, 960 - hx - HOLE, 20, 800),
    strip('floor-back', -400, back - HOLE),
    strip('floor-middle', back + HOLE, front - HOLE),
    strip('floor-front', front + HOLE, 400),
  ];
}

/** The walls behind a cup, renamed so a second cup can have its own. */
export const pocketFor = (tag: string, hx: number, hz: number, yaw: number) =>
  pocket(hx, hz, yaw).map((wall) => ({ ...wall, id: `${wall.id}-${tag}` }));

export const cupFor = (id: string, hx: number, hz: number): Goal => ({ ...cup(hx, hz), id });

/** A terrain box turned about the depth axis by `a`. */
export const tilted = (id: string, x: number, y: number, z: number, w: number, h: number, d: number, a: number) =>
  ({ ...slab(id, x, y, z, w, h, d), a }) as TerrainPiece;

/** A metal box that slides up out of the way while `signalFrom` sends a signal. */
export const door = (id: string, x: number, y: number, z: number, w: number, h: number, d: number, from: string) =>
  ({ ...slab(id, x, y, z, w, h, d), material: 'metal', door: { signalFrom: from } }) as TerrainPiece;

/** A part seated in a socket: its position and turn, with the matching planar angle. */
export function seated(id: string, kind: Kind, socket: Pose): Part {
  const q = socket.q ?? [0, 0, 0, 1];
  return { ...piece(id, kind, socket.x, socket.y, socket.z ?? 0, q), a: 2 * Math.atan2(q[2], q[3]) };
}
