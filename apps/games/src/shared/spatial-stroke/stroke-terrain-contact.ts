import { quatFromAngle, SPATIAL_DEPTH, type Quat } from '../machine-space.ts';
import { terrainPolygons } from '../machine-terrain-geometry.ts';
import type { TerrainPiece } from '../machine-terrain-types.ts';
import type { V3 } from '../machine-tunnel-frame.ts';
import { strokeBoxOverlap } from './stroke-box-overlap.ts';
import type { StrokeMesh } from './stroke-mesh.ts';
import { strokePrismOverlap } from './stroke-prism-overlap.ts';

/** Identify the first contacted authored solid, using the same extrusions as spatial physics. */
export function firstStrokeTerrainContact(
  mesh: StrokeMesh,
  origin: V3,
  pose: Quat,
  terrain: readonly TerrainPiece[],
): string | undefined {
  for (const piece of terrain) {
    const [x, y, z, w] = piece.q ?? quatFromAngle(piece.a ?? 0);
    const centre: V3 = [piece.x, piece.y, piece.z ?? 0];
    const halfDepth = (piece.size.d ?? SPATIAL_DEPTH) / 2;
    if (piece.shape === 'box') {
      const box = {
        center: { x: centre[0], y: centre[1], z: centre[2] },
        half: { x: piece.size.w / 2, y: piece.size.h / 2, z: halfDepth },
        q: { x, y, z, w },
      };
      if (strokeBoxOverlap(mesh, origin, pose, box)) return piece.id;
    } else {
      // A quarter-ring is six distinct prisms, not its bounding box or a convex hull of the ring.
      const outlines = terrainPolygons({ ...piece, x: 0, y: 0, a: 0 });
      if (
        outlines.some((outline) =>
          strokePrismOverlap(mesh, origin, pose, { origin: centre, pose: [x, y, z, w], outline, halfDepth }),
        )
      )
        return piece.id;
    }
  }
  return undefined;
}
