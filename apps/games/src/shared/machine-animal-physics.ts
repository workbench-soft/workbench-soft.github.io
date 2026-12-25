import { PARTS, type Body } from './machine.ts';
import { hasState, markState } from './machine-part-state.ts';
import { recordPhysicsEvent } from './machine-physics-events.ts';
import { THINK_TICKS, isCreature, type AnimalProfile } from './machine-animal-profile.ts';
import { curtain, lizard, monkey, opener } from './machine-animal-extras.ts';
import { catMind, mouseMind, pedestrianMind, type Mind, type Scene } from './machine-animal-mind.ts';
import { back, goes, pace, STILL } from './machine-animal-sight.ts';
import type { Realm, Thing } from './machine-realm.ts';

const STEER = 10;
const HOP = 1.4;
const profileOf = ({ model }: Thing) => PARTS[model.kind].animal as AnimalProfile;
const kindOf = <E extends Thing>(entries: readonly E[], kind: string) =>
  entries.filter(({ model }) => model.kind === kind);
const withMode = <E extends Thing>(entries: readonly E[], mode: AnimalProfile['mode']) =>
  entries.filter((entry) => PARTS[entry.model.kind].animal?.mode === mode);

// A cat that touches a free mouse catches it, cartoon style: the mouse sits still with `hit`.
function catches<E extends Thing>({ realm, items, cats, mice }: Scene<E>) {
  if (!cats.length || !mice.length) return () => {};
  return realm.onMeet(cats, mice, (cat, mouse) => {
    if (hasState(items, mouse.model.id, 'hit')) return;
    markState(items, mouse.model.id, 'hit');
    recordPhysicsEvent(items, 'contact', cat.model.id, mouse.model.id);
  });
}

// Feet steer only on the ground; a leap or a fall keeps its momentum.
function walk<E extends Thing>(realm: Realm<E>, entry: E, { dir }: Mind, speed: number, think: boolean) {
  let v = realm.velocity(entry);
  const mass = realm.mass(entry);
  // A stalled walker hops a little, so a seam between floor beams does not hold it.
  if (think && goes(dir) && pace(v) < speed * 0.1 && Math.abs(v.y) < 0.2) {
    realm.impulse(entry, { x: 0, y: -HOP * mass, z: 0 });
    v = realm.velocity(entry);
  }
  if (Math.abs(v.y) > 0.5) return;
  const push = (way: number, now: number) => (way * speed - now) * STEER * mass;
  if (goes(dir) || pace(v) > 0.05) realm.force(entry, { x: push(dir.x, v.x), y: 0, z: push(dir.z, v.z) });
}

// G06: mice, cats and pedestrians decide every THINK_TICKS and steer each tick;
// a powered can opener opens food cans in reach. Runs in entry order.
export function animalUpdater<E extends Thing>(realm: Realm<E>, entries: readonly E[], items: Body[]) {
  const animals = entries.filter((entry) => isCreature(PARTS[entry.model.kind].animal));
  const cans = withMode(entries, 'food');
  const extras = [
    ...withMode(entries, 'opener').map((entry) => opener(realm, entry, cans, items)),
    ...withMode(entries, 'monkey').map((entry) => monkey(realm, entry, kindOf(entries, 'banana'), items)),
    ...withMode(entries, 'curtain').map((entry) => curtain(realm, entry, items)),
    ...withMode(entries, 'lizard').map((entry) => lizard(realm, entry, entries)),
  ];
  if (!animals.length && !extras.length) return () => {};
  const aquariums = kindOf(entries, 'aquarium');
  const scene: Scene<E> = {
    realm,
    items,
    entries,
    mice: withMode(entries, 'mouse'),
    cats: withMode(entries, 'cat'),
    cheese: kindOf(entries, 'toyCheese'),
    food: [],
    blasts: new Set(),
  };
  const minds = animals.map((entry) => {
    realm.stand(entry);
    const facing = entry.model.flip ? back(realm.ahead(entry)) : realm.ahead(entry);
    const mind: Mind = { dir: STILL, facing, scared: 0, stun: 0, stuck: 0, fallSpeed: 0 };
    return { entry, profile: profileOf(entry), mind };
  });
  const meet = catches(scene);
  let tick = 0;
  return () => {
    const think = tick++ % THINK_TICKS === 0;
    meet();
    for (const extra of extras) extra(think);
    if (think) {
      const open = cans.filter((can) => hasState(items, can.model.id, 'on'));
      scene.food = [...open, ...aquariums.filter((tank) => hasState(items, tank.model.id, 'broken'))];
    }
    for (const { entry, profile, mind } of minds) {
      if (profile.mode === 'pedestrian') {
        const { y } = realm.velocity(entry);
        if (mind.fallSpeed >= profile.stunFall && Math.abs(y) < 0.5) mind.stun = profile.stunTicks;
        mind.fallSpeed = y;
      }
      if (think && profile.mode === 'mouse') mouseMind(scene, entry, profile, mind);
      if (think && profile.mode === 'cat') catMind(scene, entry, profile, mind);
      if ((think || mind.stun) && profile.mode === 'pedestrian') pedestrianMind(realm, entry, profile, mind);
      if (goes(mind.dir)) realm.face(entry, mind.dir);
      if ('speed' in profile) walk(realm, entry, mind, profile.speed, think);
    }
  };
}
