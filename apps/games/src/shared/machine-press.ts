import type { World } from 'planck';
import type { Entry } from './machine-physics-bodies.ts';

/** Calls `press` each time a loose body arrives at `entry` faster than `push` m/s. */
export function onPress(world: World, entry: Entry, push: number, press: () => void) {
  world.on('begin-contact', (contact) => {
    const a = contact.getFixtureA().getBody();
    const b = contact.getFixtureB().getBody();
    if (a !== entry.body && b !== entry.body) return;
    const other = a === entry.body ? b : a;
    const v = other.getLinearVelocity();
    if (other.isDynamic() && Math.hypot(v.x, v.y) >= push) press();
  });
}
