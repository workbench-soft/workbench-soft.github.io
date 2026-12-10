import type { ColliderDesc } from '@dimforge/rapier3d-deterministic-compat';
import { collisionProxy, sensorFixture } from '../machine-body-contract.ts';
import { checkedMaterial } from '../machine-physical-parameters.ts';
import { PPM } from '../machine-physics-bodies.ts';
import { PARTS, type Kind } from '../machine.ts';
import type { RapierApi } from './rapier-load.ts';

/** Extrusion depth for flat catalogue outlines, in pixels. */
export const EXTRUDE_DEPTH = 48;
// The planar world counts a contact once its normal impulse passes 0.01 N s per 1/60 s step.
export const CONTACT_FORCE = 0.6;

// A planar outline becomes a slab EXTRUDE_DEPTH deep; round parts become spheres.
function outline(R: RapierApi, kind: Kind): ColliderDesc[] {
  const proxy = collisionProxy(PARTS[kind]);
  const half = EXTRUDE_DEPTH / (2 * PPM);
  if (proxy.shape === 'circle') return [R.ColliderDesc.ball(proxy.radius / PPM)];
  if (proxy.shape === 'box') return [R.ColliderDesc.cuboid(proxy.width / (2 * PPM), proxy.height / (2 * PPM), half)];
  return proxy.boxes.map(({ x, y, w, h, angle }) =>
    R.ColliderDesc.cuboid(w / (2 * PPM), h / (2 * PPM), half)
      .setTranslation(x / PPM, y / PPM, 0)
      .setRotation({ x: 0, y: 0, z: Math.sin(angle / 2), w: Math.cos(angle / 2) }),
  );
}

/** Colliders for one part with its catalogue material. */
export function spatialColliders(R: RapierApi, kind: Kind): ColliderDesc[] {
  const spec = PARTS[kind];
  const { density, friction, restitution } = checkedMaterial(kind, spec);
  return outline(R, kind).map((desc) =>
    desc
      .setDensity(density)
      .setFriction(friction)
      .setRestitution(restitution)
      .setSensor(sensorFixture(spec))
      .setActiveEvents(R.ActiveEvents.CONTACT_FORCE_EVENTS)
      .setContactForceEventThreshold(CONTACT_FORCE),
  );
}
