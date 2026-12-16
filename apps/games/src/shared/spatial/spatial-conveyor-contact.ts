import type { Collider, RigidBody, TempContactManifold, Vector } from '@dimforge/rapier3d-deterministic-compat';
import { add, rotate, subtract } from './spatial-pose.ts';

const dot = (a: Vector, b: Vector) => a.x * b.x + a.y * b.y + a.z * b.z;
const scale = (v: Vector, k: number): Vector => ({ x: v.x * k, y: v.y * k, z: v.z * k });
const cross = (a: Vector, b: Vector): Vector => ({
  x: a.y * b.z - a.z * b.y,
  y: a.z * b.x - a.x * b.z,
  z: a.x * b.y - a.y * b.x,
});

function loadedPoint(manifold: TempContactManifold, flipped: boolean) {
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

function inverseContactMass(body: RigidBody, point: Vector, tangent: Vector) {
  const invMass = body.effectiveInvMass();
  const translation = dot(tangent, { x: invMass.x * tangent.x, y: invMass.y * tangent.y, z: invMass.z * tangent.z });
  const r = cross(subtract(point, body.worldCom()), tangent);
  const m = body.effectiveWorldInvInertia();
  const rotation = dot(r, {
    x: m.m11 * r.x + m.m12 * r.y + m.m13 * r.z,
    y: m.m12 * r.x + m.m22 * r.y + m.m23 * r.z,
    z: m.m13 * r.x + m.m23 * r.y + m.m33 * r.z,
  });
  return translation + rotation;
}

/** Drive the belt loop around its local depth axis. Depth-facing end caps have no moving surface. */
export function driveConveyorContact(
  manifold: TempContactManifold,
  flipped: boolean,
  target: Collider,
  body: RigidBody,
  axis: Vector,
  speed: number,
  friction: number,
) {
  const outward = scale(manifold.normal(), flipped ? -1 : 1);
  const along = cross(axis, outward);
  const length = Math.hypot(along.x, along.y, along.z);
  if (manifold.numSolverContacts() === 0) return;
  const contact = loadedPoint(manifold, flipped);
  if (!contact) return;
  const point = add(target.translation(), rotate(target.rotation(), contact.center));
  const desired = scale(along, length < 1e-6 ? 0 : speed / length);
  const velocity = body.velocityAtPoint(point);
  const slip = subtract(desired, subtract(velocity, scale(outward, dot(velocity, outward))));
  const slipSpeed = Math.hypot(slip.x, slip.y, slip.z);
  if (slipSpeed < 1e-6) return;
  const tangent = scale(slip, 1 / slipSpeed);
  const inverseMass = inverseContactMass(body, point, tangent);
  if (inverseMass <= 0) return;
  const traction = ((friction + target.friction()) / 2) * contact.load;
  const impulse = Math.min(traction, slipSpeed / inverseMass);
  if (impulse > 0) body.applyImpulseAtPoint(scale(tangent, impulse), point, true);
}
