import type { Body, Kind } from './machine.ts';
import type { MachineSoundImpact } from './machine-sound-types.ts';

// This palette describes audible surfaces; it never changes fixture materials.
const instruments = { finishBell: 'bell', finishGong: 'gong', squeakPad: 'squeak' } as const;
type Material = MachineSoundImpact['material'];
const made = (material: Material, kinds: readonly Kind[]) =>
  Object.fromEntries(kinds.map((kind) => [kind, material])) as Partial<Record<Kind, Material>>;

const DOMINOES = ['domino', 'dominoTall', 'dominoHeavy', 'miniDomino', 'narrowDomino', 'broadDomino'] as const;
const SEESAWS = ['lever', 'seesaw', 'compactSeesaw', 'shallowSeesaw', 'offsetLever', 'reverseOffsetLever'] as const;
const DOORS = ['compactSwingDoor', 'wideSwingDoor', 'reverseSwingDoor', 'narrowSwingDoor', 'trapdoor'] as const;
const SWINGS = ['lightCounterLever', 'heavyCounterLever', 'reverseCounterLever'] as const;
const PENDULUMS = ['shortPendulum', 'longPendulum', 'heavyPendulum'] as const;
const ANIMALS = ['mouse', 'cat', 'lizard', 'pedestrian'] as const;

// Every part here can move, or was mapped before. Machines, tools and toys keep the metal default.
const materials: Partial<Record<Kind, Material>> = {
  ...made('wood', [...DOMINOES, 'lowDomino', 'leadDomino', ...SEESAWS, ...DOORS, ...SWINGS, ...PENDULUMS]),
  ...made('wood', ['crate', 'timber', 'woodBall', 'largeWoodBall', 'woodRing', 'hardwoodCube', 'plank', 'powderKeg']),
  // A dull knock is the nearest voice for stone and a heavy resin ball.
  ...made('wood', ['bowling', 'brick']),
  ...made('rubber', ['rubber', 'balloon', 'post', 'grip', 'bumper', 'trampoline', 'rubberCylinder', 'rubberBrake']),
  ...made('rubber', ['longBrake', 'gripDomino', 'superBall', 'beachBall', 'springBumper', 'dampedBumper']),
  ...made('glass', ['marble', 'ice', 'aquarium', 'vase', 'nitro', 'billiardBall']),
  ...made('soft', ['block', 'cork', 'cushion', 'feltBrake', 'coatedTrack', 'softStop', ...ANIMALS]),
  ...made('soft', ['toyCheese', 'banana', 'dynamite', 'match', 'springGlove', 'hotAirBalloon']),
  ...instruments,
};

export function soundMaterial(kind: Kind): Material {
  return materials[kind] ?? 'metal';
}

/** A part in a hit, in either engine. */
export type ImpactSide = { model: Pick<Body, 'id' | 'kind'>; body: { isDynamic(): boolean } };

export function impactSource(a: ImpactSide, b: ImpactSide) {
  // Instruments retain their own voice regardless of which cargo strikes them.
  if (Object.hasOwn(instruments, a.model.kind)) return a.model;
  if (Object.hasOwn(instruments, b.model.kind)) return b.model;
  // Prefer the moving payload to its track; equal body types use a stable ID.
  if (a.body.isDynamic() !== b.body.isDynamic()) return a.body.isDynamic() ? a.model : b.model;
  return a.model.id < b.model.id ? a.model : b.model;
}
