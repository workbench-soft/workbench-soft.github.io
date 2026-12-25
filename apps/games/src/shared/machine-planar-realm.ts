import type { World } from 'planck';
import type { Entry } from './machine-physics-bodies.ts';
import { touching, trackStrikes } from './machine-fire-strikes.ts';
import { airOn, blowFrom } from './machine-air-flows.ts';
import { planarCreatures } from './machine-planar-creatures.ts';
import { shatter } from './machine-prop-impact.ts';
import { cutPlanarRopes } from './machine-rope-cut.ts';
import type { Body } from './machine.ts';
import { onPress } from './machine-press.ts';
import type { Realm } from './machine-realm.ts';

/** Where popped balloons go, in metres. */
const AWAY = -100;
const flat = ({ x, y }: { x: number; y: number }) => ({ x, y, z: 0 });

/** Planck's side of the shared W18 rules. */
export const planarRealm = (world: World, entries: readonly Entry[], items: Body[]): Realm<Entry> => ({
  at: ({ body }) => flat(body.getPosition()),
  centre: ({ body }) => flat(body.getWorldCenter()),
  velocity: ({ body }) => flat(body.getLinearVelocity()),
  mass: ({ body }) => body.getMass(),
  axis: ({ body }, local) => flat(body.getWorldVector(local)),
  spin: ({ body }) => body.getAngularVelocity(),
  turned: ({ body }) => {
    const start = body.getAngle();
    return () => body.getAngle() - start;
  },
  ahead: () => ({ x: 1, y: 0, z: 0 }),
  axled: ({ axle }) => !!axle,
  gravity: () => world.getGravity().y,
  jointed: ({ body }) => !!body.getJointList(),
  loose: ({ body }) => body.isDynamic(),
  wake: ({ body }) => body.setAwake(true),
  force: ({ body }, newtons) => body.applyForceToCenter(newtons, true),
  impulse: ({ body }, push) => body.applyLinearImpulse(push, body.getWorldCenter(), true),
  ...planarCreatures(world),
  setVelocity: ({ body }, v) => {
    body.setLinearVelocity(v);
    body.setAwake(true);
  },
  vanish: ({ body }) => {
    body.setLinearVelocity({ x: 0, y: 0 });
    body.setTransform({ x: body.getPosition().x, y: AWAY }, 0);
    body.setActive(false);
  },
  shatter: (entry) => shatter(entry, items),
  cutRopes: (entry, reach) => cutPlanarRopes(world, entries, entry, reach),
  touching: (a, b) => touching(a.body, b.body),
  remove: ({ body }) => body.setActive(false),
  blow: (air, from, target, mass) => {
    const push = airOn(blowFrom(from, air), target, mass);
    return push && flat(push);
  },
  presses: (entry, push) => {
    let landed = false;
    onPress(world, entry, push, () => (landed = true));
    return () => {
      const result = landed;
      landed = false;
      return result;
    };
  },
  strikes: (watched) => trackStrikes(world, watched),
});
