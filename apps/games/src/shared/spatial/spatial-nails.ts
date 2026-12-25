import type { RigidBody, UnitImpulseJoint, World } from '@dimforge/rapier3d-deterministic-compat';
import { PPM } from '../machine-physics-bodies.ts';
import { PARTS } from '../machine.ts';
import type { RapierApi } from './rapier-load.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { spatialDepth } from './spatial-catalog.ts';
import { conjugate, ORIGIN, rotate, subtract } from './spatial-pose.ts';

/** How far a nail reaches past its own ends, in px, so one set on a face still goes in. */
const POINT = 4;

// The shaft runs along the nail's own z axis.
function pierces(R: RapierApi, nail: SpatialEntry, body: RigidBody) {
  const half = (spatialDepth(PARTS[nail.model.kind]) / 2 + POINT) / PPM;
  const shaft = rotate(nail.body.rotation(), { x: 0, y: 0, z: 1 });
  const at = nail.body.translation();
  const start = { x: at.x - shaft.x * half, y: at.y - shaft.y * half, z: at.z - shaft.z * half };
  const ray = new R.Ray(start, shaft);
  for (let i = 0; i < body.numColliders(); i++) if (body.collider(i).castRay(ray, 2 * half, true) >= 0) return true;
  return false;
}

/** G05: each nail pins the first loose part its shaft goes through; the part then turns about the nail. */
export function connectSpatialNails(R: RapierApi, world: World, entries: SpatialEntry[]) {
  const held = new Set<SpatialEntry>();
  for (const nail of entries) {
    if (!PARTS[nail.model.kind].nail) continue;
    for (let i = 0; i < nail.body.numColliders(); i++) nail.body.collider(i).setSensor(true);
    const target = entries.find(
      (entry) =>
        !held.has(entry) && !PARTS[entry.model.kind].nail && entry.body.isDynamic() && pierces(R, nail, entry.body),
    );
    if (!target) continue;
    held.add(target);
    const { body } = target;
    // The axle takes the pose of the part, so one local axis serves both ends of the joint.
    const at = nail.body.translation();
    const turn = body.rotation();
    const axle = world.createRigidBody(R.RigidBodyDesc.fixed().setTranslation(at.x, at.y, at.z).setRotation(turn));
    const local = rotate(conjugate(turn), subtract(at, body.translation()));
    const axis = rotate(conjugate(turn), rotate(nail.body.rotation(), { x: 0, y: 0, z: 1 }));
    const joint = world.createImpulseJoint(R.JointData.revolute(ORIGIN, local, axis), axle, body, true);
    target.pivot ??= joint as UnitImpulseJoint;
  }
}
