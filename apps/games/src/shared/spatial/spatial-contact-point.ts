import type { RigidBody, TempContactManifold, Vector } from '@dimforge/rapier3d-deterministic-compat';
import { axleDot } from './spatial-axle.ts';
import { add, subtract } from './spatial-pose.ts';

export const scale = (v: Vector, k: number): Vector => ({ x: v.x * k, y: v.y * k, z: v.z * k });
export const cross = (a: Vector, b: Vector): Vector => ({
  x: a.y * b.z - a.z * b.y,
  y: a.z * b.x - a.x * b.z,
  z: a.x * b.y - a.y * b.x,
});

/** Where the load of a manifold rests, in the frame of the second collider asked about, and how heavy it is in N s. */
export function loadedPoint(manifold: TempContactManifold, flipped: boolean) {
  let center: Vector = { x: 0, y: 0, z: 0 };
  let load = 0;
  for (let i = 0; i < manifold.numContacts(); i++) {
    const impulse = manifold.contactImpulse(i);
    if (impulse <= 0) continue;
    const point = flipped ? manifold.localContactPoint1(i) : manifold.localContactPoint2(i);
    if (!point) continue;
    center = add(center, scale(point, impulse));
    load += impulse;
  }
  return load > 0 ? { center: scale(center, 1 / load), load } : undefined;
}

/** How much speed one N s along `tangent` gives the body at `point`. */
export function inverseContactMass(body: RigidBody, point: Vector, tangent: Vector) {
  const invMass = body.effectiveInvMass();
  const translation = axleDot(tangent, {
    x: invMass.x * tangent.x,
    y: invMass.y * tangent.y,
    z: invMass.z * tangent.z,
  });
  const r = cross(subtract(point, body.worldCom()), tangent);
  const m = body.effectiveWorldInvInertia();
  const rotation = axleDot(r, {
    x: m.m11 * r.x + m.m12 * r.y + m.m13 * r.z,
    y: m.m12 * r.x + m.m22 * r.y + m.m23 * r.z,
    z: m.m13 * r.x + m.m23 * r.y + m.m33 * r.z,
  });
  return translation + rotation;
}
