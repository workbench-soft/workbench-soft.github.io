import type { World } from 'planck';
import { PARTS, type Body } from './machine.ts';
import type { Entry } from './machine-physics-bodies.ts';
import { hasState, markState } from './machine-part-state.ts';
import { recordPhysicsEvent } from './machine-physics-events.ts';
import { THINK_TICKS, isCreature, type AnimalProfile } from './machine-animal-profile.ts';
import { curtain, lizard, monkey, opener } from './machine-animal-extras.ts';
import { catMind, mouseMind, pedestrianMind, type Mind, type Scene } from './machine-animal-mind.ts';

const STEER = 10;
const HOP = 1.4;
const profileOf = (entry: Entry) => PARTS[entry.model.kind].animal as AnimalProfile;
const kindOf = (entries: Entry[], kind: string) => entries.filter(({ model }) => model.kind === kind);
const withMode = (entries: Entry[], mode: AnimalProfile['mode']) =>
  entries.filter((entry) => PARTS[entry.model.kind].animal?.mode === mode);

// A cat that touches a free mouse catches it, cartoon style: the mouse sits still with `hit`.
function catches(world: World, scene: Scene) {
  world.on('begin-contact', (contact) => {
    const a = contact.getFixtureA().getBody();
    const b = contact.getFixtureB().getBody();
    const cat = scene.cats.find(({ body }) => body === a || body === b);
    const mouse = scene.mice.find(({ body }) => body === a || body === b);
    if (!cat || !mouse || hasState(scene.items, mouse.model.id, 'hit')) return;
    markState(scene.items, mouse.model.id, 'hit');
    recordPhysicsEvent(scene.items, 'contact', cat.model.id, mouse.model.id);
  });
}

// G06: mice, cats and pedestrians decide every THINK_TICKS and steer each tick;
// a powered can opener opens food cans in reach. Runs in entry order.
export function animalUpdater(world: World, entries: Entry[], items: Body[]) {
  const animals = entries.filter((entry) => isCreature(PARTS[entry.model.kind].animal));
  const cans = withMode(entries, 'food');
  const extras = [
    ...withMode(entries, 'opener').map((entry) => opener(entry, cans, items)),
    ...withMode(entries, 'monkey').map((entry) => monkey(world, entry, kindOf(entries, 'banana'), items)),
    ...withMode(entries, 'curtain').map((entry) => curtain(entry, items)),
    ...withMode(entries, 'lizard').map((entry) => lizard(entry, entries)),
  ];
  if (!animals.length && !extras.length) return () => {};
  const aquariums = kindOf(entries, 'aquarium');
  const scene: Scene = {
    world,
    items,
    entries,
    mice: withMode(entries, 'mouse'),
    cats: withMode(entries, 'cat'),
    cheese: kindOf(entries, 'toyCheese'),
    food: [],
    blasts: new Set(),
  };
  const minds = new Map<Entry, Mind>();
  for (const entry of animals) {
    entry.body.setFixedRotation(true);
    minds.set(entry, { dir: 0, facing: entry.model.flip ? -1 : 1, scared: 0, stun: 0, stuck: 0, fallSpeed: 0 });
  }
  if (scene.cats.length && scene.mice.length) catches(world, scene);
  let tick = 0;
  return () => {
    const think = tick++ % THINK_TICKS === 0;
    for (const extra of extras) extra(think);
    if (think) {
      const open = cans.filter((can) => hasState(items, can.model.id, 'on'));
      scene.food = [...open, ...aquariums.filter((tank) => hasState(items, tank.model.id, 'broken'))];
    }
    for (const entry of animals) {
      const profile = profileOf(entry);
      const mind = minds.get(entry)!;
      const v = entry.body.getLinearVelocity();
      if (profile.mode === 'pedestrian') {
        if (mind.fallSpeed >= profile.stunFall && Math.abs(v.y) < 0.5) mind.stun = profile.stunTicks;
        mind.fallSpeed = v.y;
      }
      if (think && profile.mode === 'mouse') mouseMind(scene, entry, profile, mind);
      if (think && profile.mode === 'cat') catMind(scene, entry, profile, mind);
      if ((think || mind.stun) && profile.mode === 'pedestrian') pedestrianMind(entry, profile, mind);
      if (!('speed' in profile)) continue;
      // A stalled walker hops a little, so a seam between floor beams does not hold it.
      if (think && mind.dir !== 0 && Math.abs(v.x) < profile.speed * 0.1 && Math.abs(v.y) < 0.2) {
        entry.body.applyLinearImpulse({ x: 0, y: -HOP * entry.body.getMass() }, entry.body.getWorldCenter(), true);
      }
      // Feet steer only on the ground; a leap or a fall keeps its momentum.
      if (Math.abs(v.y) > 0.5) continue;
      const push = (mind.dir * profile.speed - v.x) * STEER * entry.body.getMass();
      if (mind.dir !== 0 || Math.abs(v.x) > 0.05) entry.body.applyForceToCenter({ x: push, y: 0 }, true);
    }
  };
}
