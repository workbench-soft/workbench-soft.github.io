import type { Part } from './machine.ts';
import type { Level } from './machine-level-types.ts';
import { quatFromAngle, type Quat } from './machine-space.ts';
import type { Socket } from './machine-terrain-types.ts';
import { resolveTerrain } from './machine-terrain-resolve.ts';

export const SOCKET_SNAP = 32;
type Pose = Pick<Part, 'x' | 'y' | 'a'> & Partial<Pick<Part, 'z' | 'q'>>;

const near = (a: number, b: number, limit: number) => Math.abs(a - b) <= limit;
const socketTurn = (s: Socket) => s.q ?? quatFromAngle(s.a ?? 0);
const sameTurn = (a: Quat, b: Quat) => Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]) >= 1 - 1e-6;

// A planar socket matches by angle; a spatial one by its depth and quaternion too.
export function seatedSocket(level: Level, part: Pose): Socket | undefined {
  return resolveTerrain(level).sockets.find(
    (s) =>
      near(s.x, part.x, 0.5) &&
      near(s.y, part.y, 0.5) &&
      near(s.z ?? 0, part.z ?? 0, 0.5) &&
      (s.q || level.space === 'spatial'
        ? sameTurn(socketTurn(s), part.q ?? quatFromAngle(part.a))
        : near(s.a ?? 0, part.a, 0.01)),
  );
}

export function nearbySocket(level: Level, part: Pose): Socket | undefined {
  let best: Socket | undefined;
  let distance = SOCKET_SNAP;
  for (const socket of resolveTerrain(level).sockets) {
    const d = Math.hypot(socket.x - part.x, socket.y - part.y, (socket.z ?? 0) - (part.z ?? 0));
    if (d <= distance) [best, distance] = [socket, d];
  }
  return best;
}

// A niche of a spatial mission also sets the depth and the whole turn, with or without its own quaternion.
function socketPose(s: Socket, spatial: boolean) {
  if (!s.q && !spatial) return { x: s.x, y: s.y, a: s.a ?? 0 };
  const q = socketTurn(s);
  return { x: s.x, y: s.y, z: s.z ?? 0, q, a: 2 * Math.atan2(q[2], q[3]) };
}

// A part dropped near a free socket that accepts its kind takes the socket pose.
export function snapToSocket<T extends Part>(level: Level, part: T, parts: readonly Part[]): T {
  const socket = nearbySocket(level, part);
  if (!socket || !socket.accepts.includes(part.kind)) return part;
  const taken = parts.some((other) => other.id !== part.id && seatedSocket(level, other)?.id === socket.id);
  return taken ? part : { ...part, ...socketPose(socket, level.space === 'spatial') };
}
