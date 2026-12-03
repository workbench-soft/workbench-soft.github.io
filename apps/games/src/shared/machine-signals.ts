import type { World } from 'planck';
import { PARTS, type Body, type Link } from './machine.ts';
import type { Entry } from './machine-physics-bodies.ts';

import { signalState, signalEdges, hasSignal } from './machine-signal-graph.ts';
export { activeSignals, signalPath } from './machine-signal-graph.ts';

export function isPowered(items: Body[], model: Body) {
  return PARTS[model.kind].signal !== 'actuator' || hasSignal(items, model.id);
}

export function configureSignals(world: World, entries: Entry[], items: Body[], links: Link[]) {
  if (!entries.some(({ model }) => PARTS[model.kind].signal)) return () => {};
  const { active, provenance } = signalState(items);
  const byBody = new Map(entries.map(({ model, body }) => [body, model]));
  const byId = new Map(entries.map((entry) => [entry.model.id, entry]));
  const { outgoing, incoming } = signalEdges(links);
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
        const type = PARTS[model.kind].signal;
        const inputs = incoming.get(to) ?? [];
        if (type === 'and' && (inputs.length !== 2 || !inputs.every((id) => active.has(id)))) continue;
        const sources = type === 'and' ? inputs : [queue[i]];
        provenance.set(
          to,
          sources.flatMap((id) => {
            const parent = byId.get(id)?.model;
            return parent ? [parent] : [];
          }),
        );
        if (type === 'timer') pending.set(to, tick + 21);
        else if (type === 'actuator' || type === 'and' || type === 'or') activate(to);
      }
    }
    queue.length = 0;
  };
}
