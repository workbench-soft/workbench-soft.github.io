import type { RigidBody, RigidBodyDesc, UnitImpulseJoint } from '@dimforge/rapier3d-deterministic-compat';
import { bodyType } from '../machine-body-contract.ts';
import type { PartSpec } from '../machine-materials.ts';
import { PPM } from '../machine-physics-bodies.ts';
import { quatFromAngle } from '../machine-space.ts';
import type { Body } from '../machine.ts';
import type { RapierApi } from './rapier-load.ts';
import { rotate } from './spatial-pose.ts';

export type SpatialEntry = {
  model: Body;
  body: RigidBody;
  rotor?: UnitImpulseJoint;
  pivot?: UnitImpulseJoint;
  slide?: UnitImpulseJoint;
};

/** The rigid body of one part, the twin of the planar `createEntries` body settings. */
export function bodyDesc(R: RapierApi, model: Body, spec: PartSpec): RigidBodyDesc {
  const type = bodyType(spec);
  const desc =
    type === 'static'
      ? R.RigidBodyDesc.fixed()
      : type === 'kinematic'
        ? R.RigidBodyDesc.kinematicVelocityBased()
        : R.RigidBodyDesc.dynamic();
  const [x, y, z, w] = model.q ?? quatFromAngle(model.a);
  const rotation = { x, y, z, w };
  const spin = spec.signal === 'actuator' ? 0 : type === 'kinematic' ? (spec.motor ?? 0) : model.spin;
  return desc
    .setTranslation(model.x / PPM, model.y / PPM, (model.z ?? 0) / PPM)
    .setRotation(rotation)
    .setLinvel(model.vx / PPM, model.vy / PPM, 0)
    .setAngvel(type === 'kinematic' ? rotate(rotation, { x: 0, y: 0, z: spin }) : { x: 0, y: 0, z: spin })
    .setLinearDamping(0.06)
    .setAngularDamping(0.12)
    .setGravityScale(spec.prop?.mode === 'ball' ? (spec.prop.gravity ?? 1) : 1)
    .setCcdEnabled(!spec.fixed);
}

// Writes the solver pose back into the shared model that goals, frames and renderers read.
export function writeBack({ model, body }: SpatialEntry) {
  const t = body.translation();
  const r = body.rotation();
  const v = body.linvel();
  model.x = t.x * PPM;
  model.y = t.y * PPM;
  model.z = t.z * PPM;
  model.q = [r.x, r.y, r.z, r.w];
  model.a = 2 * Math.atan2(r.z, r.w);
  model.vx = v.x * PPM;
  model.vy = v.y * PPM;
  model.spin = body.angvel().z;
}
