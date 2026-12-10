import type { Part } from './machine.ts';
import type { Level } from './machine-level-types.ts';
import type { Socket, TerrainPiece } from './machine-terrain-types.ts';
import { spatialWallHit } from './machine-terrain-spatial.ts';
import { resolveTerrain } from './machine-terrain-resolve.ts';
import {
  partPolygons,
  pointInPolygon,
  polygonsOverlap,
  rectPolygon,
  terrainPolygons,
} from './machine-terrain-geometry.ts';

// Stable codes the server sends and the client translates.
export const PLACEMENT_CODES = [
  'terrain-wall',
  'terrain-no-build',
  'terrain-build-only',
  'terrain-socket-only',
  'terrain-socket-kind',
  'terrain-socket-taken',
  'terrain-adjust-range',
] as const;
export type PlacementCode = (typeof PLACEMENT_CODES)[number];
export const PLACEMENT_GAP = 2;
export const SOCKET_SNAP = 32;

const near = (a: number, b: number, limit: number) => Math.abs(a - b) <= limit;

export function seatedSocket(level: Level, part: Pick<Part, 'x' | 'y' | 'a'>): Socket | undefined {
  return resolveTerrain(level).sockets.find(
    (s) => near(s.x, part.x, 0.5) && near(s.y, part.y, 0.5) && near(s.a ?? 0, part.a, 0.01),
  );
}

export function nearbySocket(level: Level, part: Pick<Part, 'x' | 'y'>): Socket | undefined {
  let best: Socket | undefined;
  let distance = SOCKET_SNAP;
  for (const socket of resolveTerrain(level).sockets) {
    const d = Math.hypot(socket.x - part.x, socket.y - part.y);
    if (d <= distance) [best, distance] = [socket, d];
  }
  return best;
}

// A part dropped near a free socket that accepts its kind takes the socket pose.
export function snapToSocket<T extends Part>(level: Level, part: T, parts: readonly Part[]): T {
  const socket = nearbySocket(level, part);
  if (!socket || !socket.accepts.includes(part.kind)) return part;
  const pose = { x: socket.x, y: socket.y, a: socket.a ?? 0 };
  const taken = parts.some((other) => other.id !== part.id && seatedSocket(level, other)?.id === socket.id);
  return taken ? part : { ...part, ...pose };
}

function socketIssue(level: Level, part: Part, parts: readonly Part[], socket: Socket): PlacementCode | undefined {
  if (!socket.accepts.includes(part.kind)) return 'terrain-socket-kind';
  const others = parts.filter((other) => other.id !== part.id && seatedSocket(level, other)?.id === socket.id);
  return others.length ? 'terrain-socket-taken' : undefined;
}

// Why a player part may not stand where it is; undefined when it may.
export function placementIssue(level: Level, part: Part, parts: readonly Part[]): PlacementCode | undefined {
  const terrain = resolveTerrain(level);
  const seated = seatedSocket(level, part);
  if (seated) return socketIssue(level, part, parts, seated);
  const close = nearbySocket(level, part);
  if (close && !close.accepts.includes(part.kind)) return 'terrain-socket-kind';
  const shape = partPolygons(part);
  const hits = (poly: readonly (readonly [number, number])[]) =>
    shape.some((own) => polygonsOverlap(own, poly, PLACEMENT_GAP));
  // A spatial mission judges walls in depth too, so parts may stand in front of, behind or on them.
  const wall = (piece: TerrainPiece) =>
    level.space === 'spatial' ? spatialWallHit(piece, part) : terrainPolygons(piece).some(hits);
  if (terrain.terrain.some(wall)) return 'terrain-wall';
  const zones = terrain.zones.map((zone) => ({ zone, poly: rectPolygon(zone, zone.size) }));
  if (zones.some(({ zone, poly }) => zone.kind === 'noBuild' && hits(poly))) return 'terrain-no-build';
  if (!level.buildOnlyInZones) return undefined;
  const allowed = zones.filter(({ zone }) => zone.kind === 'buildOnly');
  if (!allowed.length) return 'terrain-socket-only';
  const inside = allowed.some(
    ({ zone, poly }) =>
      (!zone.accepts || zone.accepts.includes(part.kind)) &&
      shape.every((own) => own.every(([x, y]) => pointInPolygon(poly, x, y))),
  );
  return inside ? undefined : 'terrain-build-only';
}

export function hasPlacementRules(level: Level | undefined): boolean {
  if (!level) return false;
  const terrain = resolveTerrain(level);
  return !!(terrain.terrain.length || terrain.zones.length || terrain.sockets.length || level.buildOnlyInZones);
}
