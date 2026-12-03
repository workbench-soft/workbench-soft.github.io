import type { World } from 'planck';
import { PARTS, type Body, type Link } from './machine.ts';
import type { Entry } from './machine-physics-bodies.ts';
import { signalState, hasSignal } from './machine-signal-graph.ts';
import { activeInputs, orderedSignalNodes } from './machine-signal-order.ts';
export { activeSignals, signalPath } from './machine-signal-graph.ts';

export function isPowered(items: Body[], model: Body) {
  return PARTS[model.kind].signal !== 'actuator' || hasSignal(items, model.id);
}

export function configureSignals(world: World, entries: Entry[], items: Body[], links: Link[]) {
  if (!entries.some(({ model }) => PARTS[model.kind].signal)) return () => {};
  const { active, provenance, history } = signalState(items);
  const byBody = new Map(entries.map(({ model, body }) => [body, model]));
  const nodes = orderedSignalNodes(entries, links);
  const pending = new Map<string, number>();
  let tick = 0;
  world.on('begin-contact', (contact) => {
    const a = byBody.get(contact.getFixtureA().getBody());
    const b = byBody.get(contact.getFixtureB().getBody());
    if (!a || !b) return;
    const sensor =
      PARTS[a.kind].signal === 'sensor' && !PARTS[b.kind].fixed
        ? a
        : PARTS[b.kind].signal === 'sensor' && !PARTS[a.kind].fixed
          ? b
          : undefined;
    if (sensor) {
      active.add(sensor.id);
      history.add(sensor.id);
    }
  });
  return () => {
    tick++;
    for (const node of nodes) {
      const { model, body, axle } = node.entry;
      const id = model.id;
      const sources = activeInputs(node, active);
      let on = !!sources;
      if (node.kind === 'timer') {
        if (!sources) pending.delete(id);
        else if (!pending.has(id)) pending.set(id, tick + 21);
        on = !!sources && tick >= pending.get(id)!;
      }
      if (on && sources) provenance.set(id, sources);
      else provenance.delete(id);
      if (on === active.has(id)) continue;
      if (on) {
        active.add(id);
        history.add(id);
      } else active.delete(id);
      if (axle && PARTS[model.kind].drive !== undefined) {
        axle.enableMotor(on);
        body.setAwake(true);
      }
      const speed = PARTS[model.kind].motor;
      if (speed !== undefined) body.setAngularVelocity(on ? speed : 0);
    }
  };
}
