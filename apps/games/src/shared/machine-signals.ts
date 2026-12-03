import type { World } from 'planck';
import { PARTS, type Body, type Link } from './machine.ts';
import type { Entry } from './machine-physics-bodies.ts';

const states = new WeakMap<Body[], Set<string>>();
const parents = new WeakMap<Body[], Map<string, Body>>();

export function signalPath(items: Body[], model: Body) {
  const provenance = parents.get(items);
  const path: Body[] = [];
  for (let parent = provenance?.get(model.id); parent && path.length < 240; parent = provenance?.get(parent.id))
    path.push(parent);
  return path.toReversed();
}
export const activeSignals = (items: Body[]): string[] => [...(states.get(items) ?? [])];

export function isPowered(items: Body[], model: Body) {
  return PARTS[model.kind].signal !== 'actuator' || !!states.get(items)?.has(model.id);
}

export function configureSignals(world: World, entries: Entry[], items: Body[], links: Link[]) {
  if (!entries.some(({ model }) => PARTS[model.kind].signal)) return () => {};
  const active = new Set<string>();
  states.set(items, active);
  const provenance = new Map<string, Body>();
  parents.set(items, provenance);
  const byBody = new Map(entries.map(({ model, body }) => [body, model]));
  const byId = new Map(entries.map((entry) => [entry.model.id, entry]));
  const wires = links.filter((link) => link.type === 'wire');
  const outgoing = new Map<string, string[]>();
  for (const { from, to } of wires) {
    const list = outgoing.get(from) ?? [];
    list.push(to);
    outgoing.set(from, list);
  }
  const pending = new Map<string, number>();
  const queue: string[] = [];
  let tick = 0;
  function activate(id: string) {
    if (active.has(id)) return;
    const entry = byId.get(id);
    if (!entry) return;
    active.add(id);
    queue.push(id);
    const speed = PARTS[entry.model.kind].motor;
    if (speed !== undefined) entry.body.setAngularVelocity(speed);
  }
  world.on('begin-contact', (contact) => {
    const a = contact.getFixtureA().getBody();
    const b = contact.getFixtureB().getBody();
    const sensor =
      PARTS[byBody.get(a)?.kind ?? 'ball'].signal === 'sensor' && b.isDynamic()
        ? byBody.get(a)
        : PARTS[byBody.get(b)?.kind ?? 'ball'].signal === 'sensor' && a.isDynamic()
          ? byBody.get(b)
          : undefined;
    if (sensor) activate(sensor.id);
  });
  return () => {
    tick++;
    for (const [id, due] of pending) {
      if (due <= tick) {
        pending.delete(id);
        activate(id);
      }
    }
    for (let i = 0; i < queue.length; i++) {
      for (const to of outgoing.get(queue[i]) ?? []) {
        if (active.has(to) || pending.has(to)) continue;
        const model = byId.get(to)?.model;
        if (!model) continue;
        const parent = byId.get(queue[i])?.model;
        if (parent) provenance.set(to, parent);
        if (PARTS[model.kind].signal === 'timer') pending.set(to, tick + 21);
        else if (PARTS[model.kind].signal === 'actuator') activate(to);
      }
    }
    queue.length = 0;
  };
}
