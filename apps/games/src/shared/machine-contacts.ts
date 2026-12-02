import type { Body as PhysicsBody, World } from 'planck';
import type { Body, Kind } from './machine.ts';

const histories = new WeakMap<Body[], Set<string>>();
const key = (id: string, kind: Kind) => id + ':' + kind;

export function trackContacts(world: World, items: Body[], entries: { model: Body; body: PhysicsBody }[]) {
  const models = new Map(entries.map(({ model, body }) => [body, model]));
  const hits = new Set<string>();
  histories.set(items, hits);
  world.on('post-solve', (contact, impulse) => {
    if (!impulse.normalImpulses.some((value) => value > 0.01)) return;
    const a = models.get(contact.getFixtureA().getBody());
    const b = models.get(contact.getFixtureB().getBody());
    if (!a || !b) return;
    if (a.id.startsWith('challenge-')) hits.add(key(a.id, b.kind));
    if (b.id.startsWith('challenge-')) hits.add(key(b.id, a.kind));
  });
}

export function contacted(items: Body[], id: string, kind: Kind) {
  return histories.get(items)?.has(key(id, kind)) ?? false;
}
