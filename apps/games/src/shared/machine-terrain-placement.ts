import type { Part } from './machine.ts';
import type { Level } from './machine-level-types.ts';
import type { Socket, TerrainPiece } from './machine-terrain-types.ts';
import { spatialWallHit } from './machine-terrain-spatial.ts';
import { spatialZoneIssue } from './machine-terrain-spatial-zones.ts';
import { nearbySocket, seatedSocket } from './machine-terrain-sockets.ts';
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
export { nearbySocket, seatedSocket, snapToSocket, SOCKET_SNAP } from './machine-terrain-sockets.ts';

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
  if (level.space === 'spatial') return spatialZoneIssue(level, terrain.zones, part, PLACEMENT_GAP);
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
