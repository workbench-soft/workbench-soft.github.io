import type { World } from 'planck';
import type { Entry } from './machine-physics-bodies.ts';
import { touching, trackStrikes } from './machine-fire-strikes.ts';
import type { Realm } from './machine-realm.ts';

const flat = ({ x, y }: { x: number; y: number }) => ({ x, y, z: 0 });

/** Planck's side of the shared W18 rules. */
export const planarRealm = (world: World): Realm<Entry> => ({
  at: ({ body }) => flat(body.getPosition()),
  centre: ({ body }) => flat(body.getWorldCenter()),
  velocity: ({ body }) => flat(body.getLinearVelocity()),
  mass: ({ body }) => body.getMass(),
  axis: ({ body }, local) => flat(body.getWorldVector(local)),
  loose: ({ body }) => body.isDynamic(),
  wake: ({ body }) => body.setAwake(true),
  force: ({ body }, newtons) => body.applyForceToCenter(newtons, true),
  impulse: ({ body }, push) => body.applyLinearImpulse(push, body.getWorldCenter(), true),
  touching: (a, b) => touching(a.body, b.body),
  remove: ({ body }) => body.setActive(false),
  strikes: (watched) => trackStrikes(world, watched),
});
