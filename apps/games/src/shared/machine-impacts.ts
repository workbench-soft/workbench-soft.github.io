import type { World } from 'planck';
import type { Body } from './machine.ts';
import type { Entry } from './machine-physics-bodies.ts';
import { impactSource, soundMaterial } from './machine-sound-material.ts';
import { recordSoundImpact } from './machine-sound-impacts.ts';

const levels = new WeakMap<Body[], number>();

export function trackImpacts(world: World, items: Body[], entries: Entry[] = []) {
  const played = new WeakSet<object>();
  const models = new Map(entries.map((entry) => [entry.body, entry]));
  world.on('end-contact', (contact) => played.delete(contact));
  world.on('post-solve', (contact, impulse) => {
    if (played.has(contact)) return;
    const strength = Math.max(0, ...impulse.normalImpulses);
    if (strength < 0.7) return;
    played.add(contact);
    const level = Math.min(1, Math.log1p(strength) / 5);
    levels.set(items, Math.max(levels.get(items) ?? 0, level));
    const a = models.get(contact.getFixtureA().getBody());
    const b = models.get(contact.getFixtureB().getBody());
    if (!a || !b) return;
    const source = impactSource(a, b);
    recordSoundImpact(items, { id: source.id, material: soundMaterial(source.kind), level });
  });
}

export function drainImpact(items: Body[]) {
  const value = levels.get(items) ?? 0;
  levels.delete(items);
  return Math.round(value * 100) / 100;
}
