import type { World } from '@dimforge/rapier3d-deterministic-compat';
import { PPM } from '../machine-physics-bodies.ts';
import { quatFromAngle, SPATIAL_DEPTH } from '../machine-space.ts';
import { terrainPolygons } from '../machine-terrain-geometry.ts';
import { boundTerrain, TERRAIN_MATERIALS } from '../machine-terrain-physics.ts';
import type { Body } from '../machine.ts';
import type { RapierApi } from './rapier-load.ts';

/**
 * Walls, ramps, arcs and polygons of the bound level become fixed convex hulls. Each outline is
 * extruded to `size.d`, or through the whole world depth, then posed with the piece's z and q.
 * Doors and zones stay planar for now.
 */
export function createSpatialTerrain(R: RapierApi, world: World, items: Body[]): number {
  const pieces = boundTerrain(items)?.terrain.filter((piece) => !piece.door) ?? [];
  for (const piece of pieces) {
    const half = (piece.size.d ?? SPATIAL_DEPTH) / (2 * PPM);
    const [x, y, z, w] = piece.q ?? quatFromAngle(piece.a ?? 0);
    const body = world.createRigidBody(
      R.RigidBodyDesc.fixed()
        .setTranslation(piece.x / PPM, piece.y / PPM, (piece.z ?? 0) / PPM)
        .setRotation({ x, y, z, w }),
    );
    const { friction, restitution } = TERRAIN_MATERIALS[piece.material];
    for (const outline of terrainPolygons({ ...piece, x: 0, y: 0, a: 0 })) {
      const points = new Float32Array(
        outline.flatMap(([px, py]) => [px / PPM, py / PPM, -half, px / PPM, py / PPM, half]),
      );
      const hull = R.ColliderDesc.convexHull(points);
      if (hull) world.createCollider(hull.setFriction(friction).setRestitution(restitution), body);
    }
  }
  return pieces.length;
}
