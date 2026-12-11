import type { RigidBody } from '@dimforge/rapier3d-deterministic-compat';
import { isLightSource, type LightProfile } from '../machine-light-profile.ts';
import { lightOf } from '../machine-light-sources.ts';
import { shapedSpec } from '../machine-part-shape.ts';
import { PPM } from '../machine-physics-bodies.ts';
import type { Body, Part } from '../machine.ts';
import { rapier, rapierLoaded } from './rapier-load.ts';
import { rapierCast, spatialPose } from './spatial-light.ts';
import { traceSpatialLight, type SpatialLightTrace } from './spatial-light-trace.ts';
import { spatialColliders } from './spatial-shape.ts';

type Lit = (p: Part, profile: LightProfile) => boolean;

/**
 * Traces the beams of parts that stand still, for a view: a fixed Rapier
 * world built from the poses, queried, then freed. Unset while no source
 * shines or Rapier hasn't loaded yet.
 */
export function traceSpatialScene(parts: readonly Part[], lit: Lit): SpatialLightTrace | undefined {
  if (!rapierLoaded() || !parts.some((p) => isLightSource(lightOf(p)) && lit(p, lightOf(p)!))) return undefined;
  const R = rapier();
  const world = new R.World({ x: 0, y: 0, z: 0 });
  try {
    const colliders = new Map<number, Body>();
    const bodies = new Map<string, RigidBody>();
    for (const part of parts) {
      const { at, q } = spatialPose(part);
      const desc = R.RigidBodyDesc.fixed()
        .setTranslation(at.x / PPM, at.y / PPM, at.z / PPM)
        .setRotation(q);
      const body = world.createRigidBody(desc);
      for (const shape of spatialColliders(R, part.kind, shapedSpec(part)))
        colliders.set(world.createCollider(shape, body).handle, part as Body);
      bodies.set(part.id, body);
    }
    // The first step fills the broad phase that ray casts read; fixed bodies stay put.
    world.step();
    return traceSpatialLight(parts.map(spatialPose), rapierCast(R, world, colliders, bodies), lit);
  } finally {
    world.free();
  }
}
