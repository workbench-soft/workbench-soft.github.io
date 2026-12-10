import type { World } from 'planck';
import { PARTS, type Body } from './machine.ts';
import { PPM, type Entry } from './machine-physics-bodies.ts';
import { hasState } from './machine-part-state.ts';
import { SCARE_RADIUS, THINK_TICKS, type AnimalProfile } from './machine-animal-profile.ts';
import { distance, nearestSeen } from './machine-animal-sight.ts';

type Of<M> = Extract<AnimalProfile, { mode: M }>;
/** What an animal does until its next decision. */
export type Mind = { dir: number; facing: number; scared: number; stun: number; stuck: number; fallSpeed: number };
export type Scene = {
  world: World;
  items: Body[];
  entries: Entry[];
  mice: Entry[];
  cats: Entry[];
  cheese: Entry[];
  food: Entry[];
  blasts: Set<string>;
};

const xOf = (entry: Entry) => entry.body.getPosition().x;
/** Steps toward the target until the bodies are `stop` px apart edge to edge. */
const toward = (self: Entry, target: Entry, stop: number) => {
  const dx = (xOf(target) - xOf(self)) * PPM;
  const reach = (PARTS[self.model.kind].w + PARTS[target.model.kind].w) / 2 + stop;
  return Math.abs(dx) < reach ? 0 : Math.sign(dx);
};
const grounded = (entry: Entry) => Math.abs(entry.body.getLinearVelocity().y) < 0.2;
const hop = (entry: Entry, x: number, y: number) =>
  entry.body.applyLinearImpulse(
    { x: x * entry.body.getMass(), y: y * entry.body.getMass() },
    entry.body.getWorldCenter(),
    true,
  );

/** A mouse runs from the nearest cat it sees, else to the nearest cheese it sees. */
export function mouseMind(scene: Scene, self: Entry, profile: Of<'mouse'>, mind: Mind) {
  if (hasState(scene.items, self.model.id, 'hit')) return void (mind.dir = 0);
  const cat = nearestSeen(scene.world, self, scene.cats, profile.sight);
  if (cat) return void (mind.dir = Math.sign(xOf(self) - xOf(cat)) || 1);
  const cheese = nearestSeen(scene.world, self, scene.cheese, profile.sight);
  mind.dir = cheese ? toward(self, cheese, 14) : 0;
}

/** The fastest loose object or fresh blast near the cat, if any scares it. */
function threat(scene: Scene, self: Entry, profile: Of<'cat'>): Entry | undefined {
  return scene.entries.find((other) => {
    if (other === self || PARTS[other.model.kind].animal || distance(self, other) > SCARE_RADIUS) return false;
    if (hasState(scene.items, other.model.id, 'exploded') && !scene.blasts.has(other.model.id)) return true;
    const v = other.body.getLinearVelocity();
    return other.body.isDynamic() && Math.hypot(v.x, v.y) >= profile.scare;
  });
}

/** A cat flees a scare, else hunts the nearest free mouse it sees, else walks to food. */
export function catMind(scene: Scene, self: Entry, profile: Of<'cat'>, mind: Mind) {
  if (mind.scared > 0) return void (mind.scared -= THINK_TICKS);
  const danger = threat(scene, self, profile);
  if (danger) {
    if (hasState(scene.items, danger.model.id, 'exploded')) scene.blasts.add(danger.model.id);
    mind.scared = profile.fleeTicks;
    mind.dir = Math.sign(xOf(self) - xOf(danger)) || 1;
    return void (grounded(self) && hop(self, mind.dir * 2, -4));
  }
  const free = scene.mice.filter((mouse) => !hasState(scene.items, mouse.model.id, 'hit'));
  const mouse = nearestSeen(scene.world, self, free, profile.sight);
  if (mouse) {
    mind.dir = toward(self, mouse, 0) || 1;
    if (distance(self, mouse) <= profile.pounce && grounded(self)) hop(self, mind.dir * 3, -3);
    return;
  }
  const food = nearestSeen(scene.world, self, scene.food, profile.sight);
  mind.dir = food ? toward(self, food, 6) : 0;
}

/** A pedestrian walks its way, turns when a wall stops it, and sits out a hard landing. */
export function pedestrianMind(self: Entry, profile: Of<'pedestrian'>, mind: Mind) {
  if (mind.stun > 0) {
    mind.stun = Math.max(0, mind.stun - THINK_TICKS);
    return void (mind.dir = 0);
  }
  const moving = Math.abs(self.body.getLinearVelocity().x) > profile.speed * 0.2;
  mind.stuck = mind.dir !== 0 && !moving ? mind.stuck + 1 : 0;
  if (mind.stuck >= 3) {
    mind.facing = -mind.facing;
    mind.stuck = 0;
  }
  mind.dir = mind.facing;
}
