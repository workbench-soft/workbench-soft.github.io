import type { RigidBody, World } from '@dimforge/rapier3d-deterministic-compat';
import { PPM } from '../machine-physics-bodies.ts';
import { quatFromAngle, SPATIAL_DEPTH } from '../machine-space.ts';
import { terrainPolygons } from '../machine-terrain-geometry.ts';
import { watchWalls } from '../machine-wall-breaks.ts';
import { boundTerrain, TERRAIN_MATERIALS } from '../machine-terrain-physics.ts';
import type { TerrainPiece } from '../machine-terrain-types.ts';
import type { Body } from '../machine.ts';
import type { RapierApi } from './rapier-load.ts';

/** An A11 door: a kinematic body that slides by its signal. The handle survives a snapshot restore. */
export type SpatialDoor = { piece: TerrainPiece; handle: number };

function pieceBody(R: RapierApi, world: World, piece: TerrainPiece): RigidBody {
  const [x, y, z, w] = piece.q ?? quatFromAngle(piece.a ?? 0);
  const desc = piece.door ? R.RigidBodyDesc.kinematicPositionBased() : R.RigidBodyDesc.fixed();
  return world.createRigidBody(
    desc.setTranslation(piece.x / PPM, piece.y / PPM, (piece.z ?? 0) / PPM).setRotation({ x, y, z, w }),
  );
}

/** Each outline is extruded to `size.d`, or through the whole world depth, then posed with the piece's z and q. */
function wallBody(R: RapierApi, world: World, piece: TerrainPiece): RigidBody {
  const half = (piece.size.d ?? SPATIAL_DEPTH) / (2 * PPM);
  const body = pieceBody(R, world, piece);
  const { friction, restitution } = TERRAIN_MATERIALS[piece.material];
  for (const outline of terrainPolygons({ ...piece, x: 0, y: 0, a: 0 })) {
    const points = new Float32Array(
      outline.flatMap(([px, py]) => [px / PPM, py / PPM, -half, px / PPM, py / PPM, half]),
    );
    const hull = R.ColliderDesc.convexHull(points);
    if (hull) world.createCollider(hull.setFriction(friction).setRestitution(restitution), body);
  }
  return body;
}

/** Bodies of the walls a blast can break, by wall. */
export type SpatialWalls = Map<TerrainPiece, RigidBody['handle'][]>;

/** Replaces a wall by what a blast left of it. */
export function watchSpatialWalls(R: RapierApi, world: World, items: Body[], walls: SpatialWalls) {
  watchWalls(items, [...walls.keys()], (piece, left) => {
    for (const handle of walls.get(piece)!) world.removeRigidBody(world.getRigidBody(handle));
    walls.set(
      piece,
      left.map((run) => wallBody(R, world, run).handle),
    );
  });
}

/**
 * Walls, ramps, arcs and polygons of the bound level become convex hulls: fixed bodies, or kinematic
 * ones for doors. Each outline is extruded to `size.d`, or through the whole world depth, then posed
 * with the piece's z and q. Zones stay out of the solver; the terrain observer reads them.
 */
export function createSpatialTerrain(R: RapierApi, world: World, items: Body[]) {
  const doors: SpatialDoor[] = [];
  const walls: SpatialWalls = new Map();
  const bound = boundTerrain(items);
  for (const piece of bound?.terrain ?? []) {
    const body = wallBody(R, world, piece);
    if (piece.door) doors.push({ piece, handle: body.handle });
    if (bound!.breakable.includes(piece)) walls.set(piece, [body.handle]);
  }
  return { doors, walls };
}
