import type { Rotation, World } from '@dimforge/rapier3d-deterministic-compat';
import type { Realm, Vec } from '../machine-realm.ts';
import { PARTS, type Body } from '../machine.ts';
import { rapier } from './rapier-load.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { forwardOf } from './spatial-fields.ts';
import { spatialDriveTorque } from './spatial-joints.ts';
import { multiply, subtract } from './spatial-pose.ts';
import { spatialTugs } from './spatial-ropes.ts';
import { touches } from './spatial-touch.ts';

type Creatures = Pick<Realm<SpatialEntry>, 'sees' | 'onMeet' | 'stand' | 'face' | 'drive' | 'tugs' | 'open'>;

/** A direction along the ground; a part that points straight up or down heads right. */
export function level({ x, z }: Vec): Vec {
  const length = Math.hypot(x, z);
  return length < 0.01 ? { x: 1, y: 0, z: 0 } : { x: x / length, y: 0, z: z / length };
}

/** The turn about the vertical that takes one level direction to another, without trigonometry. */
function yaw(from: Vec, to: Vec): Rotation {
  const w = Math.sqrt(Math.max(0, (1 + from.x * to.x + from.z * to.z) / 2));
  return w < 1e-3 ? { x: 0, y: 1, z: 0, w: 0 } : { x: 0, y: (from.z * to.x - from.x * to.z) / (2 * w), z: 0, w };
}

// Asks each fixed collider in turn: the world's own ray cast knows nothing before the first step.
// An open curtain is a sensor, so it hides nothing.
function sees(world: World, from: SpatialEntry, to: SpatialEntry) {
  const { Ray } = rapier();
  const ray = new Ray(from.body.translation(), subtract(to.body.translation(), from.body.translation()));
  let blocked = false;
  world.forEachCollider((collider) => {
    const body = collider.parent();
    if (blocked || !body?.isFixed() || !body.isEnabled() || collider.isSensor()) return;
    if (body.handle === from.body.handle || body.handle === to.body.handle) return;
    blocked = collider.castRay(ray, 1, true) >= 0;
  });
  return !blocked;
}

/** What the G06 animals ask of Rapier. */
export function spatialCreatures(world: World, items: Body[], colliders: Map<number, Body>): Creatures {
  const stance = new Map<SpatialEntry, { front: Vec; rotation: Rotation }>();
  return {
    sees: (from, to) => sees(world, from, to),
    onMeet: (some, others, meet) => () => {
      for (const a of some)
        for (const { part } of touches(world, a.body, colliders)) {
          const b = others.find(({ model }) => model === part);
          if (b) meet(a, b);
        }
    },
    stand: (entry) => {
      const { x, z } = level(forwardOf(entry));
      const turn = entry.model.flip ? -1 : 1;
      stance.set(entry, { front: { x: x * turn, y: 0, z: z * turn }, rotation: entry.body.rotation() });
      entry.body.lockRotations(true, true);
    },
    face: (entry, way) => {
      const start = stance.get(entry);
      if (start) entry.body.setRotation(multiply(yaw(start.front, way), start.rotation), true);
    },
    drive: ({ model, body, rotor }, on) => {
      rotor?.setMotorMaxForce(on ? spatialDriveTorque(model, PARTS[model.kind]) : 0);
      if (on && body.isSleeping()) body.wakeUp();
    },
    tugs: (entry) => spatialTugs(world, items, entry),
    open: ({ body }) => {
      for (let i = 0; i < body.numColliders(); i++) body.collider(i).setSensor(true);
    },
  };
}
