import type { RigidBody, UnitImpulseJoint, Vector } from '@dimforge/rapier3d-deterministic-compat';
import { PPM } from '../machine-physics-scale.ts';
import { PARTS, type Link } from '../machine.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { spatialRotorAxis } from './spatial-joints.ts';
import { rotate, subtract } from './spatial-pose.ts';

/** A shaft or a rack in a drive. `width` is the pitch diameter; a rack is `linear` and moves along `axis`. */
export type Axle = {
  id: string;
  body: RigidBody;
  joint: UnitImpulseJoint;
  axis: Vector;
  width: number;
  linear: boolean;
  switched: boolean;
  torque: number;
};

export const axleDot = (a: Vector, b: Vector) => a.x * b.x + a.y * b.y + a.z * b.z;
const cross = (a: Vector, b: Vector): Vector => ({
  x: a.y * b.z - a.z * b.y,
  y: a.z * b.x - a.x * b.z,
  z: a.x * b.y - a.y * b.x,
});

export function attachedAxle({ model, body, rotor, slide }: SpatialEntry): Axle {
  const { id, kind } = model;
  const spec = PARTS[kind];
  if (!rotor) {
    const axis = rotate(slide!.body1().rotation(), { x: 1, y: 0, z: 0 });
    // One metre a second at the teeth is one unit of its speed, as if it were a wheel of 1 m radius.
    return { id, body, joint: slide!, axis, width: 2 * PPM, linear: true, switched: false, torque: Infinity };
  }
  const torque = spec.clutchTorque === undefined ? Infinity : (model.clutchTorque ?? spec.clutchTorque);
  const axis = spatialRotorAxis(rotor);
  return { id, body, joint: rotor, axis, width: spec.w, linear: false, switched: !!spec.clutch, torque };
}

/** Whether the two turn the same way about their own axes. A rack goes where the teeth of its pinion push it. */
export function turnsAlong(a: Axle, b: Axle, { type }: Link) {
  if (type !== 'rack') return axleDot(a.axis, b.axis) < 0 === (type === 'gear');
  const [rack, pinion] = a.linear ? [a, b] : [b, a];
  const teeth = subtract(rack.body.translation(), pinion.body.translation());
  return axleDot(cross(pinion.axis, teeth), rack.axis) > 0;
}

export const speedOf = ({ body, axis, linear }: Axle) => axleDot(axis, linear ? body.linvel() : body.angvel());

export function inverseInertia({ body, axis, linear }: Axle) {
  if (linear) return 1 / body.mass();
  const { x, y, z } = axis;
  const m = body.effectiveWorldInvInertia();
  return axleDot(axis, {
    x: m.m11 * x + m.m12 * y + m.m13 * z,
    y: m.m12 * x + m.m22 * y + m.m23 * z,
    z: m.m13 * x + m.m23 * y + m.m33 * z,
  });
}

export function push({ body, axis, linear }: Axle, impulse: number) {
  const vector = { x: axis.x * impulse, y: axis.y * impulse, z: axis.z * impulse };
  if (linear) body.applyImpulse(vector, true);
  else body.applyTorqueImpulse(vector, true);
}
