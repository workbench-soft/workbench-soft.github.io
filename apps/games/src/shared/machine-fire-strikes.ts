import { testOverlap, type Body as PhysicsBody, type World } from 'planck';
import type { Entry } from './machine-physics-bodies.ts';

/**
 * Records the hardest hit each fire part took during a world step. The fire
 * updater reads it once per tick, so strikes act in a fixed order.
 */
export function trackStrikes(world: World, watched: readonly Entry[]) {
  const byBody = new Map<PhysicsBody, Entry>(watched.map((entry) => [entry.body, entry]));
  const hardest = new Map<Entry, number>();
  world.on('post-solve', (contact, impulse) => {
    const strength = Math.max(0, ...impulse.normalImpulses);
    for (const body of [contact.getFixtureA().getBody(), contact.getFixtureB().getBody()]) {
      const entry = byBody.get(body);
      if (entry && strength > (hardest.get(entry) ?? 0)) hardest.set(entry, strength);
    }
  });
  return (): ReadonlyMap<Entry, number> => {
    const result = new Map([...hardest].toSorted(([a], [b]) => watched.indexOf(a) - watched.indexOf(b)));
    hardest.clear();
    return result;
  };
}

/** True when any fixtures of the two bodies overlap or touch, static pairs included. */
export function touching(a: PhysicsBody, b: PhysicsBody): boolean {
  const xfA = a.getTransform();
  const xfB = b.getTransform();
  for (let fa = a.getFixtureList(); fa; fa = fa.getNext()) {
    for (let fb = b.getFixtureList(); fb; fb = fb.getNext()) {
      if (testOverlap(fa.getShape(), 0, fb.getShape(), 0, xfA, xfB)) return true;
    }
  }
  return false;
}
