import { DistanceJoint, World } from 'planck';
import { STEP, WORLD, type Body, type Link } from './machine.ts';
import { trackImpacts } from './machine-impacts.ts';
import { trackContacts } from './machine-contacts.ts';
import { beginEventTick } from './machine-physics-events.ts';
import { createEntries, PPM, type Entry } from './machine-physics-bodies.ts';
import { configureBelts, fieldUpdater } from './machine-forces.ts';
import { connectTransmissions } from './machine-transmission-physics.ts';
import { connectHoists } from './machine-hoist-physics.ts';
import { connectRopes } from './machine-rope-physics.ts';
import { configureSignals } from './machine-signals.ts';

// Planck uses metres, kilograms and seconds; the shared blueprint uses pixels.
const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v));
type Simulation = { world: World; entries: Entry[]; updateFields: () => void };
const simulations = new WeakMap<Body[], Simulation>();

function createSimulation(items: Body[], links: Link[]): Simulation {
  const world = new World({ gravity: { x: 0, y: 560 / PPM } });
  const entries = createEntries(world, items);
  const byId = new Map(entries.map(({ model, body }) => [model.id, body]));
  for (const link of links) {
    if (link.type) continue;
    const a = byId.get(link.from);
    const b = byId.get(link.to);
    if (!a || !b || a === b || (!a.isDynamic() && !b.isDynamic())) continue;
    const joint = new DistanceJoint(
      { frequencyHz: 3, dampingRatio: 0.55, collideConnected: true },
      a,
      b,
      a.getWorldCenter(),
      b.getWorldCenter(),
    );
    joint.setLength(Math.max(12, link.length) / PPM);
    world.createJoint(joint);
  }
  const updateWinches = connectRopes(world, entries, links);
  connectHoists(world, entries, links);
  connectTransmissions(world, entries, links, items);
  trackContacts(world, items, entries);
  trackImpacts(world, items);
  const signals = configureSignals(world, entries, items, links);
  configureBelts(world, entries, items);
  const fields = fieldUpdater(entries, items);
  return {
    world,
    entries,
    updateFields: () => {
      signals();
      fields();
      updateWinches();
    },
  };
}

// Each immutable run owns one persistent world, including contact warm-starts and sleeping bodies.
// Reset/edit creates a new model array; old worlds can then be collected.
export function step(items: Body[], links: Link[]) {
  let simulation = simulations.get(items);
  if (!simulation) {
    simulation = createSimulation(items, links);
    simulations.set(items, simulation);
  }
  beginEventTick(items);
  simulation.updateFields();
  simulation.world.step(STEP);
  for (const { model, body } of simulation.entries) {
    if (body.isStatic()) continue;
    let p = body.getPosition();
    let v = body.getLinearVelocity();
    if (Math.abs(p.x) > WORLD / PPM || Math.abs(p.y) > WORLD / PPM) {
      body.setTransform({ x: clamp(p.x, WORLD / PPM), y: clamp(p.y, WORLD / PPM) }, body.getAngle());
      body.setLinearVelocity({ x: 0, y: 0 });
      p = body.getPosition();
      v = body.getLinearVelocity();
    }
    model.x = p.x * PPM;
    model.y = p.y * PPM;
    model.a = body.getAngle();
    model.vx = v.x * PPM;
    model.vy = v.y * PPM;
    model.spin = body.getAngularVelocity();
  }
}
