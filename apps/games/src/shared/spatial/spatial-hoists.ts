import type { RigidBody, Vector, World } from '@dimforge/rapier3d-deterministic-compat';
import { STEP, type Body } from '../machine.ts';
import { axleDot } from './spatial-axle.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { hoistsOf, type Hoist } from './spatial-hoist-links.ts';
import { subtract } from './spatial-pose.ts';

/** Share of a stretched rope taken back each tick. */
const RECOVERY = 0.2;
/** Share of the error of a tick the lasting pull learns, so a jammed load doesn't swing it. */
const LEARN = 0.15;
/** A rope this much too short, in metres, still counts as taut. */
const LOOSE = 0.002;
/** Slower than this, in m/s, a hoist may fall asleep. */
const STILL = 0.005;
type Side = { body: RigidBody; from: Vector; share: number };
type Rig = { hoist: Hoist; sides: Side[]; mass: number };

function reach({ body, from }: Side) {
  const d = subtract(body.worldCom(), from);
  const length = Math.hypot(d.x, d.y, d.z);
  return { length, along: { x: d.x / length, y: d.y / length, z: d.z / length } };
}

// Pulls both loads toward the block. The side with more strands feels them all.
function haul(sides: readonly Side[], impulse: number) {
  if (!impulse) return;
  for (const side of sides) {
    if (side.body.isSleeping()) continue;
    const { along } = reach(side);
    const k = -impulse * side.share;
    side.body.applyImpulse({ x: along.x * k, y: along.y * k, z: along.z * k }, false);
  }
}

/** How fast the rope is running out, in m/s, and how much longer than itself it is, in metres. */
function measure(sides: readonly Side[], { total }: Hoist) {
  let [speed, over] = [0, -total];
  for (const side of sides) {
    const { length, along } = reach(side);
    speed += side.share * axleDot(along, side.body.linvel());
    over += side.share * length;
  }
  return { speed, over };
}

/** The pull that two free loads need this tick, in N s. */
function weightPull({ sides, mass }: Rig, gravity: number) {
  return mass * STEP * gravity * sides.reduce((sum, side) => sum + side.share * reach(side).along.y, 0);
}

// The part of a speed that the last correction doesn't explain. A pinned load may leave it undone.
const surprise = (speed: number, asked: number) =>
  speed - Math.max(Math.min(asked, 0), Math.min(Math.max(asked, 0), speed));
const within = (x: number, limit: number) => Math.max(-limit, Math.min(limit, x));

/**
 * Rapier has no pulley joint. The pull of the last tick goes in before each solver step, so a hanging
 * pair stays exact; what the step got wrong, a push or a landing, is put right after it.
 */
export function spatialHoistSolver(world: World, entries: SpatialEntry[], items: Body[]) {
  const bodies = new Map(entries.map(({ model, body }) => [model.id, body]));
  const rigs = hoistsOf(items).map((hoist): Rig => {
    const sides = hoist.strands.map(({ load, from }, i): Side => {
      return { body: bodies.get(load)!, from, share: i ? hoist.ratio : 1 };
    });
    const mass = 1 / sides.reduce((sum, { body, share }) => sum + share ** 2 / body.mass(), 0);
    return { hoist, sides, mass };
  });
  return {
    pull() {
      for (const rig of rigs) {
        rig.hoist.tension ??= rig.hoist.slack ? 0 : weightPull(rig, world.gravity.y);
        haul(rig.sides, rig.hoist.tension);
      }
    },
    settle() {
      for (const rig of rigs) {
        const { hoist, sides, mass } = rig;
        if (sides.every(({ body }) => body.isSleeping())) continue;
        const { speed, over } = measure(sides, hoist);
        const before = hoist.tension ?? 0;
        // The rope only pulls. Once it hangs loose, each load goes its own way.
        if (over + speed * STEP < -LOOSE) {
          haul(sides, Math.max(-before, mass * (speed + over / STEP)));
          hoist.tension = hoist.drift = 0;
          continue;
        }
        const drift = (RECOVERY * Math.max(0, over)) / STEP;
        const weight = weightPull(rig, world.gravity.y);
        const held = (before || weight) + within(LEARN * mass * surprise(speed, -hoist.drift), Math.abs(weight));
        hoist.tension = Math.max(0, held);
        hoist.drift = drift;
        if (Math.abs(speed) > STILL) for (const { body } of sides) if (body.isSleeping()) body.wakeUp();
        const change = mass * (speed + drift);
        haul(sides, Math.max(-before, change));
      }
    },
  };
}
