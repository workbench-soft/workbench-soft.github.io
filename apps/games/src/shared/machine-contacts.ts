import type { Body as PhysicsBody, World } from 'planck';
import type { Body, Kind } from './machine.ts';

const histories = new WeakMap<Body[], Map<string, Kind[]>>();

export function trackContacts(world: World, items: Body[], entries: { model: Body; body: PhysicsBody }[]) {
  const models = new Map(entries.map(({ model, body }) => [body, model]));
  const hits = new Map<string, Kind[]>();
  histories.set(items, hits);
  function record(a: Body, b: Body) {
    if (!a.id.startsWith('challenge-')) return;
    const events = hits.get(a.id) ?? [];
    if (events.at(-1) !== b.kind && events.length < 256) events.push(b.kind);
    hits.set(a.id, events);
  }
  world.on('post-solve', (contact, impulse) => {
    if (!impulse.normalImpulses.some((value) => value > 0.01)) return;
    const a = models.get(contact.getFixtureA().getBody());
    const b = models.get(contact.getFixtureB().getBody());
    if (!a || !b) return;
    record(a, b);
    record(b, a);
  });
}

export function contacted(items: Body[], id: string, kind: Kind | readonly Kind[]) {
  const hits = histories.get(items)?.get(id) ?? [];
  if (typeof kind === 'string') return hits.includes(kind);
  let next = 0;
  for (const hit of hits) if (hit === kind[next]) next++;
  return next === kind.length;
}
