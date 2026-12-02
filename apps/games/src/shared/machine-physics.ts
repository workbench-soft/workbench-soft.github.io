import { type Body as PhysicsBody, Box, Circle, DistanceJoint, World } from 'planck';
import { PARTS, STEP, WORLD, type Body, type Link } from './machine.ts';
import { trackContacts } from './machine-contacts.ts';

// Planck uses metres, kilograms and seconds; the shared blueprint uses pixels.
const PPM = 40;
const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v));
type Entry = { model: Body; body: PhysicsBody };
type Simulation = { world: World; entries: Entry[] };
const simulations = new WeakMap<Body[], Simulation>();

function createSimulation(items: Body[], links: Link[]): Simulation {
  const world = new World({ gravity: { x: 0, y: 560 / PPM } });
  const entries = items.map((model) => {
    const part = PARTS[model.kind];
    const motor = part.motor !== undefined;
    const body = world.createBody({
      type: motor ? 'kinematic' : part.fixed ? 'static' : 'dynamic',
      position: { x: model.x / PPM, y: model.y / PPM },
      angle: model.a,
      linearVelocity: { x: model.vx / PPM, y: model.vy / PPM },
      angularVelocity: part.motor ?? model.spin,
      bullet: !part.fixed,
      linearDamping: 0.06,
      angularDamping: 0.12,
    });
    body.createFixture(part.round ? new Circle(part.w / (2 * PPM)) : new Box(part.w / (2 * PPM), part.h / (2 * PPM)), {
      density: part.density ?? 1,
      friction: part.friction ?? 0.45,
      restitution: part.restitution ?? 0.18,
    });
    return { model, body };
  });
  const byId = new Map(entries.map(({ model, body }) => [model.id, body]));
  for (const link of links) {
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
  trackContacts(world, items, entries);
  return { world, entries };
}

// Each immutable run owns one persistent world, including contact warm-starts and sleeping bodies.
// Reset/edit creates a new model array; old worlds can then be collected.
export function step(items: Body[], links: Link[]) {
  let simulation = simulations.get(items);
  if (!simulation) {
    simulation = createSimulation(items, links);
    simulations.set(items, simulation);
  }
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
