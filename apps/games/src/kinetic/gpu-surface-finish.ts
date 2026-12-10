import type { Kind } from '../shared/machine.ts';

export const SURFACE_FINISHES = {
  metal: { metalness: 0.68, roughness: 0.27 },
  wood: { metalness: 0.02, roughness: 0.82 },
  rubber: { metalness: 0, roughness: 0.72 },
  glass: { metalness: 0.05, roughness: 0.14 },
  soft: { metalness: 0, roughness: 0.95 },
  standard: { metalness: 0.32, roughness: 0.42 },
} as const;

const finishes = SURFACE_FINISHES;
type Finish = keyof typeof finishes;

// Explicit visual classifications, independent of collision material and tint.
const byKind: Partial<Record<Kind, Finish>> = {
  ball: 'metal',
  steel: 'metal',
  rail: 'metal',
  peg: 'metal',
  weight: 'metal',
  crate: 'wood',
  domino: 'wood',
  dominoTall: 'wood',
  timber: 'wood',
  lever: 'wood',
  woodBall: 'wood',
  largeWoodBall: 'wood',
  woodRing: 'wood',
  hardwoodCube: 'wood',
  rubber: 'rubber',
  rubberCylinder: 'rubber',
  post: 'rubber',
  grip: 'rubber',
  bumper: 'rubber',
  trampoline: 'rubber',
  rubberBrake: 'rubber',
  longBrake: 'rubber',
  marble: 'glass',
  ice: 'glass',
  cork: 'soft',
  block: 'soft',
  cushion: 'soft',
  feltBrake: 'soft',
  coatedTrack: 'soft',
  softStop: 'soft',
};

export function surfaceClass(kind: Kind): Finish {
  return byKind[kind] ?? 'standard';
}

export function surfaceFinish(kind: Kind) {
  return finishes[surfaceClass(kind)];
}
