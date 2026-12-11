import type { Goal } from '../machine-level-types.ts';
import type { Quat } from '../machine-space.ts';
import type { TerrainPiece } from '../machine-terrain-types.ts';
import type { Kind, Part } from '../machine.ts';

// Shared shapes of the spatial chapter, in the physics frame: x right, y down, z toward the camera.
export const FLOOR_Y = 620;
const CUP = 38;

/** Turn about the vertical axis by `yaw`, then tilt the long axis down by `slope`. */
export function pose(yaw: number, slope: number): Quat {
  const [sy, cy, sa, ca] = [Math.sin(yaw / 2), Math.cos(yaw / 2), Math.sin(slope / 2), Math.cos(slope / 2)];
  return [sy * sa, sy * ca, cy * sa, cy * ca];
}

/** Where a part's long axis points: x and z along the floor, y down. */
export function heading(yaw: number, slope: number) {
  return { x: Math.cos(slope) * Math.cos(yaw), y: Math.sin(slope), z: -Math.cos(slope) * Math.sin(yaw) };
}

const round = (value: number) => Math.round(value * 10) / 10;

/** A ramp that holds a ball centred at (x, y, z), `along` px up the ramp from its centre. */
export function rampUnder(id: string, x: number, y: number, z: number, yaw: number, slope: number, along = 45): Part {
  const d = heading(yaw, slope);
  const normal = { x: Math.sin(slope) * Math.cos(yaw), y: -Math.cos(slope), z: -Math.sin(slope) * Math.sin(yaw) };
  const lift = 8 + 22;
  return {
    id,
    kind: 'ramp',
    x: round(x + along * d.x - lift * normal.x),
    y: round(y + along * d.y - lift * normal.y),
    z: round(z + along * d.z - lift * normal.z),
    a: 0,
    q: pose(yaw, slope),
  };
}

export const slab = (id: string, x: number, y: number, z: number, w: number, h: number, d: number): TerrainPiece =>
  ({ id, shape: 'box', material: 'stone', x, y, z, size: { w, h, d } }) as TerrainPiece;

/** A floor from `left` to `right` and `back` to `front`, open around the cup at (hx, hz). */
export function floorAround(hx: number, hz: number, left = 0, right = 960, back = -400, front = 400): TerrainPiece[] {
  const y = FLOOR_Y + 10;
  const deep = front - back;
  return [
    slab('floor-left', (left + hx - CUP) / 2, y, (back + front) / 2, hx - CUP - left, 20, deep),
    slab('floor-right', (hx + CUP + right) / 2, y, (back + front) / 2, right - hx - CUP, 20, deep),
    slab('floor-back', hx, y, (back + hz - CUP) / 2, 2 * CUP, 20, hz - CUP - back),
    slab('floor-front', hx, y, (hz + CUP + front) / 2, 2 * CUP, 20, front - hz - CUP),
  ].filter((piece) => piece.size.w > 0 && piece.size.d! > 0);
}

export const ball = (x: number, y: number, z: number): Part => ({ id: 'challenge-ball', kind: 'ball', x, y, z, a: 0 });
export const cup = (x: number, z: number): Goal => ({ id: 'challenge-ball', kind: 'hole', x, y: FLOOR_Y, z });
export const piece = (id: string, kind: Kind, x: number, y: number, z: number, q?: Quat): Part => ({
  id,
  kind,
  x,
  y,
  z,
  a: 0,
  ...(q ? { q } : {}),
});

/** Walls behind the cup at (hx, hz) on each side a ball arriving heading `yaw` runs into. */
export function pocket(hx: number, hz: number, yaw: number): TerrainPiece[] {
  const d = heading(yaw, 0);
  const at = CUP + 11;
  const walls: TerrainPiece[] = [];
  if (Math.abs(d.x) > 0.25) walls.push(slab('stop-x', hx + Math.sign(d.x) * at, FLOOR_Y - 20, hz, 22, 80, 160));
  if (Math.abs(d.z) > 0.25) walls.push(slab('stop-z', hx, FLOOR_Y - 20, hz + Math.sign(d.z) * at, 160, 80, 22));
  return walls;
}

const DEG = Math.PI / 180;
const degrees = (radians: number) => Math.round(radians / DEG);
/** A player or fixed ramp from its inspector pose. */
export const ramp = (id: string, [x, y, z, yaw, roll]: readonly number[]): Part =>
  piece(id, 'ramp', x, y, z, pose(yaw * DEG, roll * DEG));

/** Inspector pose of a ramp turned by yaw then roll: its long axis gives both angles. */
export function rampPose(part: Part): readonly [number, number, number, number, number] {
  const [x, y, z, w] = part.q ?? [0, 0, 0, 1];
  const ax = 1 - 2 * (y * y + z * z);
  const ay = 2 * (x * y + w * z);
  const az = 2 * (x * z - w * y);
  return [part.x, part.y, part.z ?? 0, degrees(Math.atan2(-az, ax)), degrees(Math.asin(ay))];
}
