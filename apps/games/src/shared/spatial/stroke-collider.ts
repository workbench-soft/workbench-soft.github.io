import type { ColliderDesc } from '@dimforge/rapier3d-deterministic-compat';
import { PPM } from '../machine-physics-bodies.ts';
import type { StrokeMesh } from '../spatial-stroke/stroke-mesh.ts';
import type { RapierApi } from './rapier-load.ts';

/** Use only on fixed stroke bodies; the render mesh and collider share the same triangles. */
export function strokeCollider(R: RapierApi, mesh: StrokeMesh, friction: number, restitution: number): ColliderDesc {
  return R.ColliderDesc.trimesh(
    Float32Array.from(mesh.vertices, (coordinate) => coordinate / PPM),
    mesh.indices,
    R.TriMeshFlags.FIX_INTERNAL_EDGES,
  )
    .setFriction(friction)
    .setRestitution(restitution);
}
