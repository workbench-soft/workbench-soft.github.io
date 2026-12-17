import { isQuat, normalQuat, quatFromAngle, SPATIAL_DEPTH, type Quat } from '../../shared/machine-space.ts';
import { terrainPolygons } from '../../shared/machine-terrain-geometry.ts';
import type { TerrainPiece } from '../../shared/machine-terrain-types.ts';
import { add, scale, sub, turn, length, type V3 } from '../../shared/machine-tunnel-frame.ts';
import { prismPlanes, type PrismPlane } from '../../shared/spatial-stroke/stroke-prism-overlap.ts';
import { firstPrismBoundary } from '../../shared/spatial-stroke/stroke-prism-ray.ts';
import type { StrokeRay } from './stroke-plane-pick.ts';

export type TerrainPickSurface = Readonly<{
  id: string;
  origin: V3;
  pose: Quat;
  inverse: Quat;
  solids: readonly (readonly PrismPlane[])[];
}>;
export type TerrainPickHit = Readonly<{ id: string; point: V3; normal: V3; distance: number }>;

/** Rebuild only when the pickable terrain geometry changes, not on pointer movement. */
export function prepareStrokeTerrain(terrain: readonly TerrainPiece[]): TerrainPickSurface[] {
  const surfaces: TerrainPickSurface[] = [];
  for (const piece of terrain) {
    const origin: V3 = [piece.x, piece.y, piece.z ?? 0];
    const rawPose = piece.q ?? quatFromAngle(piece.a ?? 0);
    const halfDepth = (piece.size.d ?? SPATIAL_DEPTH) / 2;
    if (!origin.every(Number.isFinite) || !isQuat(rawPose) || !Number.isFinite(halfDepth) || halfDepth <= 0) continue;
    const pose = normalQuat(rawPose);
    const inverse: Quat = [-pose[0], -pose[1], -pose[2], pose[3]];
    const outlines = terrainPolygons({ ...piece, x: 0, y: 0, a: 0 });
    if (outlines.some((outline) => outline.length < 3 || outline.some((point) => !point.every(Number.isFinite))))
      continue;
    const solids = outlines.map((outline) => prismPlanes(outline, halfDepth).planes);
    surfaces.push({ id: piece.id, origin, pose, inverse, solids });
  }
  return surfaces;
}

/** All hits for explicit surface choice; a nearer hit does not erase a farther candidate. */
export function pickStrokeTerrain(ray: StrokeRay, surfaces: readonly TerrainPickSurface[]): TerrainPickHit[] {
  const origin: V3 = [ray.origin.x, ray.origin.y, ray.origin.z];
  const raw: V3 = [ray.direction.x, ray.direction.y, ray.direction.z];
  const size = length(raw);
  if (!origin.every(Number.isFinite) || !Number.isFinite(size) || size === 0) return [];
  const direction: V3 = [raw[0] / size, raw[1] / size, raw[2] / size];
  const hits: TerrainPickHit[] = [];
  for (const surface of surfaces) {
    const { id, inverse, pose, solids } = surface;
    const localOrigin = turn(inverse, sub(origin, surface.origin));
    const localDirection = turn(inverse, direction);
    const hit = firstPrismBoundary(solids, localOrigin, localDirection);
    if (!hit) continue;
    const point = add(origin, scale(direction, hit.distance));
    if (point.every(Number.isFinite)) hits.push({ id, point, normal: turn(pose, hit.normal), distance: hit.distance });
  }
  return hits.toSorted((a, b) => a.distance - b.distance);
}
