import { quatFromAngle, SPATIAL_DEPTH, type Quat } from '../machine-space.ts';
import { terrainPolygons } from '../machine-terrain-geometry.ts';
import type { TerrainPiece } from '../machine-terrain-types.ts';
import type { V3 } from '../machine-tunnel-frame.ts';
import { strokeBoxOverlap } from './stroke-box-overlap.ts';
import type { StrokeMesh } from './stroke-mesh.ts';
import { strokePrismOverlap } from './stroke-prism-overlap.ts';

// Placement uses the existing 0.5 px touch allowance, not a physics clearance.
// The numerical margin makes the exact tolerance boundary nonblocking.
const PLACEMENT_TOUCH_INSET = 0.5 + 1e-6;

function firstTerrainHit(
  mesh: StrokeMesh,
  origin: V3,
  pose: Quat,
  terrain: readonly TerrainPiece[],
  touchInset: number,
): string | undefined {
  for (const piece of terrain) {
    const [x, y, z, w] = piece.q ?? quatFromAngle(piece.a ?? 0);
    const centre: V3 = [piece.x, piece.y, piece.z ?? 0];
    const halfDepth = (piece.size.d ?? SPATIAL_DEPTH) / 2;
    if (piece.shape === 'box') {
      const half = [piece.size.w / 2, piece.size.h / 2, halfDepth];
      // Keep thin barriers solid rather than erasing them with a placement inset.
      const inset = Math.min(...half) > touchInset ? touchInset : 0;
      const box = {
        center: { x: centre[0], y: centre[1], z: centre[2] },
        half: { x: half[0] - inset, y: half[1] - inset, z: half[2] - inset },
        q: { x, y, z, w },
      };
      if (strokeBoxOverlap(mesh, origin, pose, box)) return piece.id;
    } else {
      // Insetting individual quarter-ring sectors would open gaps at their shared faces.
      const prismInset = piece.shape === 'arc' ? 0 : touchInset;
      const outlines = terrainPolygons({ ...piece, x: 0, y: 0, a: 0 });
      if (
        outlines.some((outline) =>
          strokePrismOverlap(
            mesh,
            origin,
            pose,
            { origin: centre, pose: [x, y, z, w], outline, halfDepth },
            prismInset,
          ),
        )
      )
        return piece.id;
    }
  }
  return undefined;
}

/** Exact contact query, using the same authored extrusions as spatial physics. */
export function firstStrokeTerrainContact(
  mesh: StrokeMesh,
  origin: V3,
  pose: Quat,
  terrain: readonly TerrainPiece[],
): string | undefined {
  return firstTerrainHit(mesh, origin, pose, terrain, 0);
}

/** Placement policy: ignore shallow contact with single convex solids without changing the physical solid. */
export function firstStrokeTerrainObstruction(
  mesh: StrokeMesh,
  origin: V3,
  pose: Quat,
  terrain: readonly TerrainPiece[],
): string | undefined {
  return firstTerrainHit(mesh, origin, pose, terrain, PLACEMENT_TOUCH_INSET);
}
