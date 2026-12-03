import type { World } from 'planck';
import type { Body } from './machine.ts';

const levels = new WeakMap<Body[], number>();

export function trackImpacts(world: World, items: Body[]) {
  const played = new WeakSet<object>();
  world.on('end-contact', (contact) => played.delete(contact));
  world.on('post-solve', (contact, impulse) => {
    if (played.has(contact)) return;
    const strength = Math.max(0, ...impulse.normalImpulses);
    if (strength < 0.7) return;
    played.add(contact);
    const level = Math.min(1, Math.log1p(strength) / 5);
    levels.set(items, Math.max(levels.get(items) ?? 0, level));
  });
}

export function drainImpact(items: Body[]) {
  const value = levels.get(items) ?? 0;
  levels.delete(items);
  return Math.round(value * 100) / 100;
}
