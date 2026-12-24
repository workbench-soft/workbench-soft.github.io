import type { PartSpec } from '../machine-materials.ts';

/** Why a kind has no spatial physics yet; the 3D library leaves its card out. */
export type PlannedReason = 'surface' | 'fluid' | 'winch' | 'drive' | 'device';

// Each key names a planar mechanism the spatial world doesn't simulate yet.
export const PLANNED: readonly (readonly [keyof PartSpec, PlannedReason])[] = [
  ['pneumatic', 'fluid'],
  ['winch', 'winch'],
  ['hoistRatio', 'winch'],
  ['ropeSlack', 'winch'],
  ['rack', 'drive'],
  ['ratchet', 'drive'],
  ['chainLink', 'drive'],
  ['toy', 'device'],
  ['fire', 'device'],
  ['breakable', 'device'],
  ['launcher', 'device'],
  ['nail', 'device'],
  ['surprise', 'device'],
  ['air', 'device'],
  ['animal', 'device'],
];
