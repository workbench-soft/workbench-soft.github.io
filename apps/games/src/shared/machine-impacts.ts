import type { World } from 'planck';
import type { Body } from './machine.ts';
import type { Entry } from './machine-physics-bodies.ts';
import { impactSource, soundMaterial, type ImpactSide } from './machine-sound-material.ts';
import { recordSoundImpact } from './machine-sound-impacts.ts';

const levels = new WeakMap<Body[], number>();

/** Weaker hits stay silent, in newton seconds. */
export const AUDIBLE_IMPULSE = 0.7;

/** Queues the sound of a hit. A side is missing when a part hits a wall of the mission. */
export function recordImpact(items: Body[], strength: number, a?: ImpactSide, b?: ImpactSide) {
  const level = Math.min(1, Math.log1p(strength) / 5);
  levels.set(items, Math.max(levels.get(items) ?? 0, level));
  const source = a && b ? impactSource(a, b) : (a ?? b)?.model;
  if (source) recordSoundImpact(items, { id: source.id, material: soundMaterial(source.kind), level });
}

export function trackImpacts(world: World, items: Body[], entries: Entry[] = []) {
  const played = new WeakSet<object>();
  const models = new Map(entries.map((entry) => [entry.body, entry]));
  world.on('end-contact', (contact) => played.delete(contact));
  world.on('post-solve', (contact, impulse) => {
    if (played.has(contact)) return;
    const strength = Math.max(0, ...impulse.normalImpulses);
    if (strength < AUDIBLE_IMPULSE) return;
    played.add(contact);
    const [a, b] = [contact.getFixtureA(), contact.getFixtureB()].map((fixture) => models.get(fixture.getBody()));
    recordImpact(items, strength, a, b);
  });
}

export function drainImpact(items: Body[]) {
  const value = levels.get(items) ?? 0;
  levels.delete(items);
  return Math.round(value * 100) / 100;
}
