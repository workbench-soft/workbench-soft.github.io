import type { Level } from './machine-level-types.ts';
import type { TerrainPiece, Zone } from './machine-terrain-types.ts';
import * as T from './machine-terrain-types.ts';
import { isSpatialLevel } from './machine-terrain-resolve.ts';
import { convexPoints, hasIssue, holeIssue, adjustableIssue } from './machine-terrain-rules.ts';
import { ID, kinds, poseIssue, sizeIssue, tunnelIssue } from './machine-terrain-pose-rules.ts';

function pieceIssue(piece: TerrainPiece, spatial: boolean, partIds: Set<string>) {
  if (!['box', 'ramp', 'arc', 'polygon'].includes(piece.shape)) return 'invalid terrain shape';
  if (!(T.TERRAIN_MATERIAL_NAMES as readonly string[]).includes(piece.material)) return 'invalid terrain material';
  if (piece.shape === 'polygon' && !convexPoints(piece.points)) return 'terrain polygon must be convex';
  if (piece.shape !== 'polygon' && piece.points !== undefined) return 'points on a non-polygon';
  if (piece.door !== undefined && !partIds.has(piece.door?.signalFrom)) return 'door without a locked signal source';
  return poseIssue(piece, spatial) ?? sizeIssue(piece.size, spatial);
}

function zoneIssue(zone: Zone, spatial: boolean, orders: Set<number>) {
  if (!['noBuild', 'buildOnly', 'hazard', 'gate'].includes(zone.kind)) return 'invalid zone kind';
  if ((zone.kind === 'gate') !== (zone.order !== undefined)) return 'gate order mismatch';
  if (zone.order !== undefined) {
    if (!Number.isInteger(zone.order) || zone.order < 1 || orders.has(zone.order)) return 'invalid gate order';
    orders.add(zone.order);
  }
  if (zone.accepts !== undefined && (zone.kind !== 'buildOnly' || !kinds(zone.accepts))) return 'invalid zone kinds';
  return poseIssue(zone, spatial) ?? sizeIssue(zone.size, spatial);
}

// Structural checks for the W17 fields; a level without them passes untouched.
export function terrainIssue(level: Level): string | undefined {
  const spatial = isSpatialLevel(level);
  if (level.terrainVersion !== undefined && level.terrainVersion !== T.TERRAIN_VERSION)
    return 'unknown terrain version';
  const limits: [readonly unknown[] | undefined, number][] = [
    [level.terrain, T.TERRAIN_LIMIT],
    [level.zones, T.ZONE_LIMIT],
    [level.sockets, T.SOCKET_LIMIT],
    [level.tunnels, T.TUNNEL_LIMIT],
  ];
  for (const [list, max] of limits)
    if (list !== undefined && (!Array.isArray(list) || list.length > max)) return 'too much terrain';
  const ids = new Set<string>();
  const unique = (id: unknown) => typeof id === 'string' && ID.test(id) && !ids.has(id) && !!ids.add(id);
  const partIds = new Set(level.parts.map((p) => p.id));
  for (const piece of level.terrain ?? []) if (!unique(piece.id)) return 'invalid or duplicate terrain ID';
  for (const piece of level.terrain ?? []) {
    const issue = pieceIssue(piece, spatial, partIds);
    if (issue) return issue;
  }
  const orders = new Set<number>();
  for (const zone of level.zones ?? []) {
    if (!unique(zone.id)) return 'invalid or duplicate zone ID';
    const issue = zoneIssue(zone, spatial, orders);
    if (issue) return issue;
  }
  for (const s of level.sockets ?? [])
    if (!unique(s.id) || !kinds(s.accepts) || poseIssue(s, spatial)) return 'invalid socket';
  for (const t of level.tunnels ?? []) {
    if (!unique(t.id)) return 'invalid or duplicate tunnel ID';
    const issue = tunnelIssue(t, spatial);
    if (issue) return issue;
  }
  return hasIssue(level) ?? holeIssue(level) ?? adjustableIssue(level);
}
