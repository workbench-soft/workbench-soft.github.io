import type { Kind } from './machine.ts';
import type { Entry } from './machine-physics-bodies.ts';
import type { MachineSoundImpact } from './machine-sound-types.ts';

// This palette describes audible surfaces; it never changes fixture materials.
const instruments = { finishBell: 'bell', finishGong: 'gong', squeakPad: 'squeak' } as const;
const materials: Partial<Record<Kind, MachineSoundImpact['material']>> = {
  crate: 'wood',
  domino: 'wood',
  dominoTall: 'wood',
  timber: 'wood',
  lever: 'wood',
  rubber: 'rubber',
  balloon: 'rubber',
  post: 'rubber',
  grip: 'rubber',
  bumper: 'rubber',
  trampoline: 'rubber',
  marble: 'glass',
  ice: 'glass',
  block: 'soft',
  cork: 'soft',
  cushion: 'soft',
  woodBall: 'wood',
  largeWoodBall: 'wood',
  woodRing: 'wood',
  rubberCylinder: 'rubber',
  hardwoodCube: 'wood',
  rubberBrake: 'rubber',
  feltBrake: 'soft',
  coatedTrack: 'soft',
  softStop: 'soft',
  longBrake: 'rubber',
  ...instruments,
};

export function soundMaterial(kind: Kind): MachineSoundImpact['material'] {
  return materials[kind] ?? 'metal';
}

export function impactSource(a: Entry, b: Entry) {
  // Instruments retain their own voice regardless of which cargo strikes them.
  if (Object.hasOwn(instruments, a.model.kind)) return a.model;
  if (Object.hasOwn(instruments, b.model.kind)) return b.model;
  // Prefer the moving payload to its track; equal body types use a stable ID.
  if (a.body.isDynamic() !== b.body.isDynamic()) return a.body.isDynamic() ? a.model : b.model;
  return a.model.id < b.model.id ? a.model : b.model;
}
