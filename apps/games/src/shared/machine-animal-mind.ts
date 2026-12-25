import { PARTS, type Body } from './machine.ts';
import { hasState } from './machine-part-state.ts';
import { SCARE_RADIUS, THINK_TICKS, type AnimalProfile } from './machine-animal-profile.ts';
import { back, distance, goes, nearestSeen, pace, STILL, way } from './machine-animal-sight.ts';
import type { Realm, Thing, Vec } from './machine-realm.ts';

type Of<M> = Extract<AnimalProfile, { mode: M }>;
/** What an animal does until its next decision. `dir` is a unit step along the ground, or still. */
export type Mind = { dir: Vec; facing: Vec; scared: number; stun: number; stuck: number; fallSpeed: number };
export type Scene<E extends Thing> = {
  realm: Realm<E>;
  items: Body[];
  entries: readonly E[];
  mice: E[];
  cats: E[];
  cheese: E[];
  food: E[];
  blasts: Set<string>;
};

/** Steps toward the target until the bodies are `stop` px apart edge to edge. */
function toward<E extends Thing>({ realm }: Scene<E>, self: E, target: E, stop: number): Vec {
  const { ahead, far } = way(realm, self, target);
  const reach = (PARTS[self.model.kind].w + PARTS[target.model.kind].w) / 2 + stop;
  return far < reach ? STILL : ahead;
}
/** Straight away from something, or straight on when it is right here. */
function awayFrom<E extends Thing>({ realm }: Scene<E>, self: E, other: E): Vec {
  const { ahead } = way(realm, other, self);
  return goes(ahead) ? ahead : realm.ahead(self);
}
const grounded = <E extends Thing>({ realm }: Scene<E>, entry: E) => Math.abs(realm.velocity(entry).y) < 0.2;
function hop<E extends Thing>({ realm }: Scene<E>, entry: E, dir: Vec, along: number, up: number) {
  const mass = realm.mass(entry);
  realm.impulse(entry, { x: dir.x * along * mass, y: -up * mass, z: dir.z * along * mass });
}

/** A mouse runs from the nearest cat it sees, else to the nearest cheese it sees. */
export function mouseMind<E extends Thing>(scene: Scene<E>, self: E, { sight }: Of<'mouse'>, mind: Mind) {
  if (hasState(scene.items, self.model.id, 'hit')) return void (mind.dir = STILL);
  const cat = nearestSeen(scene.realm, self, scene.cats, sight);
  if (cat) return void (mind.dir = awayFrom(scene, self, cat));
  const cheese = nearestSeen(scene.realm, self, scene.cheese, sight);
  mind.dir = cheese ? toward(scene, self, cheese, 14) : STILL;
}

/** The fastest loose object or fresh blast near the cat, if any scares it. */
function threat<E extends Thing>({ realm, items, entries, blasts }: Scene<E>, self: E, { scare }: Of<'cat'>) {
  return entries.find((other) => {
    if (other === self || PARTS[other.model.kind].animal || distance(realm, self, other) > SCARE_RADIUS) return false;
    if (hasState(items, other.model.id, 'exploded') && !blasts.has(other.model.id)) return true;
    const v = realm.velocity(other);
    return realm.loose(other) && Math.hypot(v.x, v.y, v.z) >= scare;
  });
}

/** A cat flees a scare, else hunts the nearest free mouse it sees, else walks to food. */
export function catMind<E extends Thing>(scene: Scene<E>, self: E, profile: Of<'cat'>, mind: Mind) {
  if (mind.scared > 0) return void (mind.scared -= THINK_TICKS);
  const { realm, items } = scene;
  const danger = threat(scene, self, profile);
  if (danger) {
    if (hasState(items, danger.model.id, 'exploded')) scene.blasts.add(danger.model.id);
    mind.scared = profile.fleeTicks;
    mind.dir = awayFrom(scene, self, danger);
    return void (grounded(scene, self) && hop(scene, self, mind.dir, 2, 4));
  }
  const free = scene.mice.filter((mouse) => !hasState(items, mouse.model.id, 'hit'));
  const mouse = nearestSeen(realm, self, free, profile.sight);
  if (mouse) {
    const dir = toward(scene, self, mouse, 0);
    mind.dir = goes(dir) ? dir : realm.ahead(self);
    if (distance(realm, self, mouse) <= profile.pounce && grounded(scene, self)) hop(scene, self, mind.dir, 3, 3);
    return;
  }
  const food = nearestSeen(realm, self, scene.food, profile.sight);
  mind.dir = food ? toward(scene, self, food, 6) : STILL;
}

/** A pedestrian walks its way, turns when a wall stops it, and sits out a hard landing. */
export function pedestrianMind<E extends Thing>(realm: Realm<E>, self: E, profile: Of<'pedestrian'>, mind: Mind) {
  if (mind.stun > 0) {
    mind.stun = Math.max(0, mind.stun - THINK_TICKS);
    return void (mind.dir = STILL);
  }
  const moving = pace(realm.velocity(self)) > profile.speed * 0.2;
  mind.stuck = goes(mind.dir) && !moving ? mind.stuck + 1 : 0;
  if (mind.stuck >= 3) {
    mind.facing = back(mind.facing);
    mind.stuck = 0;
  }
  mind.dir = mind.facing;
}
