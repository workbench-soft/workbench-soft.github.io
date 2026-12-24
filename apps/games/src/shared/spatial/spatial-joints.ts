import type { RigidBody, UnitImpulseJoint, Vector, World } from '@dimforge/rapier3d-deterministic-compat';
import { effectiveSlide } from '../machine-linear-settings.ts';
import type { PartSpec } from '../machine-materials.ts';
import { PPM } from '../machine-physics-bodies.ts';
import type { Body } from '../machine.ts';
import type { RapierApi } from './rapier-load.ts';
import { add, ORIGIN, rotate } from './spatial-pose.ts';

/** Default rotor torque in N m, the planar `maxMotorTorque`. */
export const ROTOR_TORQUE = 120;
// A force-based motor this stiff holds its speed like the planar velocity constraint.
const MOTOR_GAIN = 1000;
const DEPTH_AXIS: Vector = { x: 0, y: 0, z: 1 };
const HEIGHT_AXIS: Vector = { x: 0, y: 1, z: 0 };
const LENGTH_AXIS: Vector = { x: 1, y: 0, z: 0 };
type Mechanism = { R: RapierApi; world: World; body: RigidBody; model: Body; spec: PartSpec };

export const spatialRotorAxis = (joint: UnitImpulseJoint) => rotate(joint.body1().rotation(), DEPTH_AXIS);

// A fixed axle at a point of the part, turned like the part so both joint frames share its local axes.
function axle({ R, world, body }: Mechanism, local: Vector): RigidBody {
  const rotation = body.rotation();
  const at = add(body.translation(), rotate(rotation, local));
  return world.createRigidBody(R.RigidBodyDesc.fixed().setTranslation(at.x, at.y, at.z).setRotation(rotation));
}

export function drive(R: RapierApi, joint: UnitImpulseJoint, speed: number, force: number) {
  joint.configureMotorModel(R.MotorModel.ForceBased);
  joint.configureMotorVelocity(speed, force * MOTOR_GAIN);
  joint.setMotorMaxForce(force);
}

export function spatialDriveTorque(model: Body, spec: PartSpec) {
  return model.driveTorque ?? spec.driveTorque ?? ROTOR_TORQUE;
}

function rotor(m: Mechanism) {
  const { R, world, body, model, spec } = m;
  const joint = world.createImpulseJoint(
    R.JointData.revolute(ORIGIN, ORIGIN, DEPTH_AXIS),
    axle(m, ORIGIN),
    body,
    true,
  ) as UnitImpulseJoint;
  if (spec.drive === undefined) return joint;
  const torque = spatialDriveTorque(model, spec);
  drive(R, joint, model.driveSpeed ?? spec.drive, torque);
  if (spec.signal === 'actuator') joint.setMotorMaxForce(0);
  return joint;
}

function pivot(m: Mechanism) {
  const { R, world, body, spec } = m;
  const offset = { x: (spec.pivotOffset ?? 0) / PPM, y: 0, z: 0 };
  const limit = spec.pivotLimit ?? 1.25;
  const { min, max } = spec.pivotTravel ?? { min: -limit, max: limit };
  // A revolute descriptor drops its limits on the way into the solver, so the joint gets them after creation.
  const joint = world.createImpulseJoint(R.JointData.revolute(ORIGIN, offset, DEPTH_AXIS), axle(m, offset), body, true);
  (joint as UnitImpulseJoint).setLimits(min, max);
  // A released catapult spring drives the arm toward its lower stop.
  if (spec.catapult) drive(R, joint as UnitImpulseJoint, -spec.catapult.speed, spec.catapult.torque);
  return joint as UnitImpulseJoint;
}

function slide(m: Mechanism, travel: NonNullable<PartSpec['slide']>) {
  const { R, world, body } = m;
  const data = R.JointData.prismatic(ORIGIN, ORIGIN, LENGTH_AXIS);
  data.limitsEnabled = true;
  data.limits = [0, travel.travel / PPM];
  const joint = world.createImpulseJoint(data, axle(m, ORIGIN), body, true) as UnitImpulseJoint;
  if (travel.speed !== undefined) drive(R, joint, travel.speed / PPM, travel.force ?? 0);
  return joint;
}

// The plate gives way along its own y axis and a damped spring brings it back to its start.
function bumper(
  { R, world, body, ...m }: Mechanism,
  { frequency, damping, travel }: NonNullable<PartSpec['compliant']>,
) {
  const data = R.JointData.prismatic(ORIGIN, ORIGIN, HEIGHT_AXIS);
  data.limitsEnabled = true;
  data.limits = [0, travel / PPM];
  const joint = world.createImpulseJoint(data, axle({ R, world, body, ...m }, ORIGIN), body, true) as UnitImpulseJoint;
  const omega = 2 * Math.PI * frequency;
  joint.configureMotorModel(R.MotorModel.ForceBased);
  joint.configureMotorPosition(0, body.mass() * omega * omega, 2 * body.mass() * damping * omega);
}

/** The twin of `prepareMechanism`: a rotor owns its axle; other parts may compose a slide and a pivot. */
export function connectSpatialMechanism(R: RapierApi, world: World, body: RigidBody, model: Body, spec: PartSpec) {
  const m = { R, world, body, model, spec };
  if (spec.transmission) return { rotor: rotor(m) };
  if (spec.compliant) bumper(m, spec.compliant);
  return {
    ...(spec.slide && { slide: slide(m, effectiveSlide(model, spec.slide)) }),
    ...(spec.pivot && { pivot: pivot(m) }),
  };
}
