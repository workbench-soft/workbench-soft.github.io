import type { Body as PhysicsBody, World } from 'planck';
import { PARTS, type Body, type Kind } from './machine.ts';

import { isPowered, signalPath } from './machine-signals.ts';
import { recordRouteIds } from './machine-route-identity.ts';
import { recordPhysicsEvent } from './machine-physics-events.ts';

const histories = new WeakMap<Body[], Map<string, Kind[]>>();

export function trackContacts(world: World, items: Body[], entries: { model: Body; body: PhysicsBody }[]) {
  const models = new Map(entries.map(({ model, body }) => [body, model]));
  const hits = new Map<string, Kind[]>();
  histories.set(items, hits);
  world.on('post-solve', (contact, impulse) => {
    if (!impulse.normalImpulses.some((value) => value > 0.01)) return;
    const a = models.get(contact.getFixtureA().getBody());
    const b = models.get(contact.getFixtureB().getBody());
    if (!a || !b) return;
    recordPhysicsEvent(items, 'contact', a.id, b.id);
    recordPhysicsEvent(items, 'contact', b.id, a.id);
    recordInteraction(items, a, b);
    recordInteraction(items, b, a);
  });
}

/** Opens an empty contact history for a world that is not Planck, such as the spatial one. */
export function startContactHistory(items: Body[]) {
  histories.set(items, new Map());
}

export function recordInteraction(items: Body[], a: Body, b: Body) {
  if (!a.id.startsWith('challenge-') || !isPowered(items, b)) return;
  const hits = histories.get(items);
  if (!hits) return;
  const events = hits.get(a.id) ?? [];
  const sources = PARTS[b.kind].signal === 'actuator' ? [...signalPath(items, b), b] : [b];
  recordRouteIds(items, a.id, sources);
  if (events.at(-1) === b.kind) return;
  for (const source of sources) {
    if (events.at(-1) !== source.kind && events.length < 256) events.push(source.kind);
  }
  hits.set(a.id, events);
}

export function contacted(items: Body[], id: string, kind: Kind | readonly Kind[]) {
  const hits = histories.get(items)?.get(id) ?? [];
  if (typeof kind === 'string') return hits.includes(kind);
  let next = 0;
  for (const hit of hits) if (hit === kind[next]) next++;
  return next === kind.length;
}
