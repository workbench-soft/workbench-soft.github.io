import type { ImpulseJoint, RigidBody, World } from '@dimforge/rapier3d-deterministic-compat';
import { PPM } from '../machine-physics-scale.ts';
import { segmentDistance } from '../machine-realm.ts';
import type { Body } from '../machine.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { add, rotate } from './spatial-pose.ts';

const ropes = new WeakMap<Body[], Set<number>>();
/** Joint handles of the ropes of a run. Rapier can't tell a rope from a spring, and handles survive a snapshot. */
export function ropeHandles(items: Body[]): Set<number> {
  const known = ropes.get(items) ?? new Set();
  ropes.set(items, known);
  return known;
}

const end = (body: RigidBody, local: { x: number; y: number; z: number }) =>
  add(body.translation(), rotate(body.rotation(), local));

/** Whether any joint holds the body: a link, an axle or a rail. */
export function jointed(world: World, body: RigidBody) {
  let held = false;
  world.impulseJoints.forEachJointHandleAttachedToRigidBody(body.handle, () => (held = true));
  return held;
}

/** Removes the ropes within `reach` px of a part, or those tied to it, and returns the parts they held. */
export function cutSpatialRopes(
  world: World,
  items: Body[],
  entries: readonly SpatialEntry[],
  { body }: SpatialEntry,
  reach?: number,
): SpatialEntry[] {
  const known = ropeHandles(items);
  const found: ImpulseJoint[] = [];
  world.impulseJoints.forEach((joint) => {
    if (!known.has(joint.handle)) return;
    const [a, b] = [joint.body1(), joint.body2()];
    const near =
      reach === undefined
        ? a.handle === body.handle || b.handle === body.handle
        : segmentDistance(body.translation(), end(a, joint.anchor1()), end(b, joint.anchor2())) <= reach / PPM;
    if (near) found.push(joint);
  });
  return found.flatMap((joint) => {
    const ends = new Set([joint.body1().handle, joint.body2().handle]);
    known.delete(joint.handle);
    world.removeImpulseJoint(joint, true);
    return entries.filter((entry) => ends.has(entry.body.handle));
  });
}
