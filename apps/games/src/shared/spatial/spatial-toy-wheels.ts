import type { Collider, ColliderDesc, RigidBody, Vector, World } from '@dimforge/rapier3d-deterministic-compat';
import type { PartSpec } from '../machine-materials.ts';
import { PPM } from '../machine-physics-scale.ts';
import type { WheelToy } from '../machine-toy-profile.ts';
import { STEP } from '../machine.ts';
import type { RapierApi } from './rapier-load.ts';
import { axleDot } from './spatial-axle.ts';
import { spatialDepth } from './spatial-catalog.ts';
import { cross, inverseContactMass, loadedPoint, scale } from './spatial-contact-point.ts';
import { layAlongDepth } from './spatial-lay.ts';
import { add, rotate, subtract } from './spatial-pose.ts';

const GRIP = 1.35;

/**
 * Two wheels, solid with the body of the toy. Separate bodies on motors, as in 2D, bounce on landing in Rapier.
 * They have no friction of their own: `driveWheels` gives them grip along the axle and drive across it.
 */
export function toyWheels(R: RapierApi, spec: PartSpec): ColliderDesc[] {
  const { toy } = spec;
  if (!toy || toy.mode === 'jump') return [];
  const depth = spatialDepth(spec);
  return [-toy.axleX, toy.axleX].map((x) =>
    R.ColliderDesc.cylinder(depth / (2 * PPM), toy.radius / PPM)
      .setTranslation(x / PPM, toy.axleY / PPM, 0)
      .setRotation(layAlongDepth)
      .setDensity((0.8 * PPM) / depth)
      .setFriction(0)
      .setFrictionCombineRule(R.CoefficientCombineRule.Min)
      .setRestitution(0.08)
      .setRestitutionCombineRule(R.CoefficientCombineRule.Max)
      .setActiveEvents(R.ActiveEvents.CONTACT_FORCE_EVENTS),
  );
}

export function wheelsOn(R: RapierApi, body: RigidBody): Collider[] {
  return Array.from({ length: body.numColliders() }, (_, i) => body.collider(i)).filter(
    (collider) => collider.shape.type === R.ShapeType.Cylinder,
  );
}

const clamp = (x: number, limit: number) => Math.max(-limit, Math.min(limit, x));

/** One wheel on one body under it: the motor brings the tread to speed, and the tyre never slides sideways. */
function roll(toy: WheelToy, on: boolean, axle: Vector, up: Vector, body: RigidBody, other: RigidBody) {
  const ahead = cross(axle, up);
  const length = Math.hypot(ahead.x, ahead.y, ahead.z);
  // The flat side of a wheel has no tread.
  if (length < 0.3) return () => {};
  const along = scale(ahead, 1 / length);
  const aside = cross(along, up);
  return (point: Vector, traction: number) => {
    const push = (way: Vector, speed: number, limit: number, at: Vector) => {
      const slip = speed - axleDot(way, subtract(body.velocityAtPoint(point), other.velocityAtPoint(point)));
      const lightness =
        inverseContactMass(body, at, way) + (other.isDynamic() ? inverseContactMass(other, point, way) : 0);
      const impulse = clamp(slip / lightness, limit);
      body.applyImpulseAtPoint(scale(way, impulse), at, true);
      if (other.isDynamic()) other.applyImpulseAtPoint(scale(way, -impulse), point, true);
    };
    const reach = toy.radius / PPM;
    // The drive goes through the middle of the toy: at the tread it would rear a light one up.
    if (on) push(along, toy.speed * reach, Math.min(traction, (toy.torque / reach) * STEP), body.worldCom());
    push(aside, 0, traction, point);
  };
}

/** Works on the loads of the step just solved, as conveyors do. */
export function driveWheels(world: World, body: RigidBody, wheels: Collider[], toy: WheelToy, on: boolean) {
  const axle = rotate(body.rotation(), { x: 0, y: 0, z: 1 });
  for (const wheel of wheels) {
    const under: Collider[] = [];
    world.contactPairsWith(wheel, (collider) => under.push(collider));
    for (const ground of under.toSorted((a, b) => a.handle - b.handle)) {
      const other = ground.parent();
      if (!other) continue;
      world.contactPair(wheel, ground, (manifold, flipped) => {
        const contact = manifold.numSolverContacts() ? loadedPoint(manifold, flipped) : undefined;
        if (!contact) return;
        const up = scale(manifold.normal(), flipped ? 1 : -1);
        const point = add(ground.translation(), rotate(ground.rotation(), contact.center));
        roll(toy, on, axle, up, body, other)(point, ((GRIP + ground.friction()) / 2) * contact.load);
      });
    }
  }
}
