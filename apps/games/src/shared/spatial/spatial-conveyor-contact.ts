import type { Collider, RigidBody, TempContactManifold, Vector } from '@dimforge/rapier3d-deterministic-compat';
import { axleDot } from './spatial-axle.ts';
import { cross, inverseContactMass, loadedPoint, scale } from './spatial-contact-point.ts';
import { add, rotate, subtract } from './spatial-pose.ts';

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
  const slip = subtract(desired, subtract(velocity, scale(outward, axleDot(velocity, outward))));
  const slipSpeed = Math.hypot(slip.x, slip.y, slip.z);
  if (slipSpeed < 1e-6) return;
  const tangent = scale(slip, 1 / slipSpeed);
  const inverseMass = inverseContactMass(body, point, tangent);
  if (inverseMass <= 0) return;
  const traction = ((friction + target.friction()) / 2) * contact.load;
  const impulse = Math.min(traction, slipSpeed / inverseMass);
  if (impulse > 0) body.applyImpulseAtPoint(scale(tangent, impulse), point, true);
}
