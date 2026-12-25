import type { RigidBody, World } from '@dimforge/rapier3d-deterministic-compat';
import { PPM } from '../machine-physics-scale.ts';
import type { ToyProfile, WheelToy } from '../machine-toy-profile.ts';
import { PARTS } from '../machine.ts';
import { rapier, type RapierApi } from './rapier-load.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { conjugate, ORIGIN, rotate, subtract } from './spatial-pose.ts';
import { driveWheels, wheelsOn } from './spatial-toy-wheels.ts';

/** Whether anything holds the body from below; y points down. */
function supported(world: World, body: RigidBody) {
  let held = false;
  for (let i = 0; i < body.numColliders(); i++) {
    const own = body.collider(i);
    world.contactPairsWith(own, (other) => {
      world.contactPair(own, other, (manifold, flipped) => {
        if (manifold.numContacts() && manifold.normal().y * (flipped ? -1 : 1) > 0.55) held = true;
      });
    });
  }
  return held;
}

function jumper(world: World, body: RigidBody, profile: Extract<ToyProfile, { mode: 'jump' }>) {
  let remaining = 0;
  return () => {
    if (remaining > 0) remaining--;
    if (remaining || body.linvel().y < -0.2 || !supported(world, body)) return;
    body.applyImpulse({ x: 0, y: -body.mass() * profile.jumpSpeed, z: 0 }, true);
    remaining = profile.cooldown;
  };
}

function driver(world: World, { body }: SpatialEntry, toy: WheelToy, bait: SpatialEntry[]) {
  const wheels = wheelsOn(rapier(), body);
  let tick = 0;
  const baitAhead = () =>
    bait.some(({ body: target }) => {
      const { x, y, z } = rotate(conjugate(body.rotation()), subtract(target.worldCom(), body.translation()));
      return x > 0 && Math.hypot(x, y, z) * PPM <= toy.reach!;
    });
  return () => {
    const on = toy.mode === 'cart' || (toy.mode === 'windup' ? tick < toy.charge! : baitAhead());
    tick++;
    if (on && body.isSleeping()) body.wakeUp();
    driveWheels(world, body, wheels, toy, on);
  };
}

/** Jumpers hop off whatever holds them. Runs before the solver step. */
export function spatialJumpers(world: World, entries: SpatialEntry[]) {
  const updates = entries.flatMap(({ model, body }) => {
    const { toy } = PARTS[model.kind];
    return toy?.mode === 'jump' ? [jumper(world, body, toy)] : [];
  });
  return () => {
    for (const update of updates) update();
  };
}

/** Carts, wind-up toys and mice drive the way they point. Runs after the step, on the loads it found. */
export function spatialWheelToys(world: World, entries: SpatialEntry[]) {
  const bait = entries.filter(({ model }) => model.kind === 'toyCheese');
  const updates = entries.flatMap((entry) => {
    const { toy } = PARTS[entry.model.kind];
    return toy && toy.mode !== 'jump' ? [driver(world, entry, toy, bait)] : [];
  });
  return () => {
    for (const update of updates) update();
  };
}

const DEPTH = { x: 0, y: 0, z: 1 };
/** A toy is too narrow to stand by itself. It keeps the way it was placed, and only pitches, as on the sheet. */
export function balanceToy(R: RapierApi, world: World, { model, body }: SpatialEntry) {
  if (!PARTS[model.kind].toy) return;
  const { AngY, AngZ } = R.JointAxesMask;
  const frame = world.createRigidBody(R.RigidBodyDesc.fixed().setRotation(body.rotation()));
  world.createImpulseJoint(R.JointData.generic(ORIGIN, ORIGIN, DEPTH, AngY | AngZ), frame, body, true);
}
