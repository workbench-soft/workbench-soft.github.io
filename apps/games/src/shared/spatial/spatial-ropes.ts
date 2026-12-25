import type { ImpulseJoint, RigidBody, World } from '@dimforge/rapier3d-deterministic-compat';
import { PPM } from '../machine-physics-scale.ts';
import { distance, segmentDistance, type Realm } from '../machine-realm.ts';
import { PARTS, type Body } from '../machine.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { add, rotate } from './spatial-pose.ts';

const ropes = new WeakMap<Body[], Map<number, number>>();
/** Joint handles of the ropes of a run, with their length in metres. Rapier can't tell a rope from a spring, and handles survive a snapshot. */
export function ropeHandles(items: Body[]): Map<number, number> {
  const known = ropes.get(items) ?? new Map<number, number>();
  ropes.set(items, known);
  return known;
}

const end = (body: RigidBody, local: { x: number; y: number; z: number }) =>
  add(body.translation(), rotate(body.rotation(), local));

const ends = (joint: ImpulseJoint) =>
  [end(joint.body1(), joint.anchor1()), end(joint.body2(), joint.anchor2())] as const;

/** The ropes on a part, for the curtain: speed of the other end and whether the rope is taut. */
export function spatialTugs(
  world: World,
  items: Body[],
  { body }: SpatialEntry,
): ReturnType<Realm<SpatialEntry>['tugs']> {
  const known = ropeHandles(items);
  const found: ReturnType<Realm<SpatialEntry>['tugs']> = [];
  world.impulseJoints.forEachJointHandleAttachedToRigidBody(body.handle, (handle) => {
    const length = known.get(handle);
    const joint = world.getImpulseJoint(handle);
    if (length === undefined || !joint) return;
    const v = (joint.body1().handle === body.handle ? joint.body2() : joint.body1()).linvel();
    found.push({ rope: handle, speed: Math.hypot(v.x, v.y, v.z), taut: distance(...ends(joint)) >= length - 0.02 });
  });
  return found;
}

/** Whether any joint holds the body: a link, an axle, a rail or the wheels of a toy. Balance alone holds no jumper. */
export function jointed(world: World, { model, body }: SpatialEntry) {
  let joints = PARTS[model.kind].toy?.mode === 'jump' ? -1 : 0;
  world.impulseJoints.forEachJointHandleAttachedToRigidBody(body.handle, () => joints++);
  return joints > 0;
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
        : segmentDistance(body.translation(), ...ends(joint)) <= reach / PPM;
    if (near) found.push(joint);
  });
  return found.flatMap((joint) => {
    const held = new Set([joint.body1().handle, joint.body2().handle]);
    known.delete(joint.handle);
    world.removeImpulseJoint(joint, true);
    return entries.filter((entry) => held.has(entry.body.handle));
  });
}
