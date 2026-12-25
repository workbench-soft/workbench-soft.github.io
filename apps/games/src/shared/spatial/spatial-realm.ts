import type { World } from '@dimforge/rapier3d-deterministic-compat';
import { shapedSpec } from '../machine-part-shape.ts';
import { PPM } from '../machine-physics-scale.ts';
import { distance, type Realm, type Vec } from '../machine-realm.ts';
import { STEP, type Body } from '../machine.ts';
import type { SpatialEntry } from './spatial-body.ts';
import { flowOn, forwardOf } from './spatial-fields.ts';
import { shatter } from './spatial-impacts.ts';
import { spatialRotorAxis } from './spatial-joints.ts';
import { spatialPresses } from './spatial-press.ts';
import { axleDot } from './spatial-transmission-graph.ts';
import { spatialDepth } from './spatial-catalog.ts';
import { cutSpatialRopes, jointed } from './spatial-ropes.ts';
import { rotate } from './spatial-pose.ts';
import { touches } from './spatial-touch.ts';

/** Bodies this close, in metres, touch: the skin Planck keeps around two shapes. */
const SKIN = 0.02;
/** Where popped balloons go, in metres, as in the planar world. */
const AWAY = -100;
const reach = ({ model }: SpatialEntry) => {
  const spec = shapedSpec(model);
  return Math.hypot(spec.w, spec.h, spatialDepth(spec)) / 2 / PPM;
};

function touching(a: SpatialEntry, b: SpatialEntry) {
  if (!a.body.isEnabled() || !b.body.isEnabled()) return false;
  if (distance(a.body.translation(), b.body.translation()) > reach(a) + reach(b) + SKIN) return false;
  for (let i = 0; i < a.body.numColliders(); i++)
    for (let j = 0; j < b.body.numColliders(); j++)
      if (a.body.collider(i).contactCollider(b.body.collider(j), SKIN)) return true;
  return false;
}

const spin = ({ rotor, body }: SpatialEntry) =>
  rotor ? axleDot(spatialRotorAxis(rotor), body.angvel()) : body.angvel().z;

/** A direction along the ground; a part that points straight up or down heads right. */
function level({ x, z }: Vec): Vec {
  const length = Math.hypot(x, z);
  return length < 0.01 ? { x: 1, y: 0, z: 0 } : { x: x / length, y: 0, z: z / length };
}

/** Rapier's side of the shared W18 rules. */
export function spatialRealm(
  world: World,
  entries: readonly SpatialEntry[],
  items: Body[],
  colliders: Map<number, Body>,
): Realm<SpatialEntry> {
  // A belt fan turns with its shaft but blows the way it was placed.
  const facing = new Map(entries.filter(({ rotor }) => rotor).map((entry) => [entry, forwardOf(entry)]));
  return {
    at: ({ body }) => body.translation(),
    centre: ({ body }) => body.worldCom(),
    velocity: ({ body }) => body.linvel(),
    mass: ({ body }) => body.mass(),
    axis: ({ body }, local) => rotate(body.rotation(), local),
    spin,
    gravity: () => world.gravity.y,
    jointed: ({ body }) => jointed(world, body),
    axled: ({ rotor }) => !!rotor,
    turned: (entry) => {
      let angle = 0;
      return () => (angle += spin(entry) * STEP);
    },
    ahead: (entry) => level(facing.get(entry) ?? forwardOf(entry)),
    blow: (air, from, target, mass) => flowOn(air, from, facing.get(from) ?? forwardOf(from), target, mass),
    presses: spatialPresses(world, entries, colliders),
    loose: ({ body }) => body.isDynamic(),
    wake: ({ body }) => body.wakeUp(),
    force: ({ body }, { x, y, z }) => body.applyImpulse({ x: x * STEP, y: y * STEP, z: z * STEP }, true),
    impulse: ({ body }, push) => body.applyImpulse(push, true),
    setVelocity: ({ body }, v) => body.setLinvel(v, true),
    touching,
    vanish: ({ body }) => {
      body.setTranslation({ ...body.translation(), y: AWAY }, false);
      body.setLinvel({ x: 0, y: 0, z: 0 }, false);
      body.setEnabled(false);
    },
    shatter: (entry) => shatter(entry, items),
    cutRopes: (entry, near) => cutSpatialRopes(world, items, entries, entry, near),
    remove: ({ body }) => {
      // Whatever leaned on the body falls, asleep or not.
      for (const other of touches(world, body, colliders)) other.body.wakeUp();
      body.setEnabled(false);
    },
    // A flat hit spreads over its corners; the planar rule reads the harder of two.
    strikes: (watched) => () =>
      new Map(
        watched.flatMap((entry) => {
          const hits = touches(world, entry.body, colliders).map(
            ({ impulse, points }) => impulse / Math.min(2, points),
          );
          return hits.length ? [[entry, Math.max(...hits)] as const] : [];
        }),
      ),
  };
}
