import type { PartSpec } from '../machine-materials.ts';

/** Why a kind has no spatial physics yet; the 3D library leaves its card out. */
export type PlannedReason = 'surface' | 'fluid' | 'winch' | 'drive' | 'signal' | 'device';

// Each key names a planar mechanism the spatial world doesn't simulate yet.
export const PLANNED: readonly (readonly [keyof PartSpec, PlannedReason])[] = [
  ['buoyancy', 'fluid'],
  ['pneumatic', 'fluid'],
  ['winch', 'winch'],
  ['hoistRatio', 'winch'],
  ['ropeSlack', 'winch'],
  ['rack', 'drive'],
  ['ratchet', 'drive'],
  ['releaseLatch', 'drive'],
  ['catapult', 'drive'],
  ['reciprocating', 'drive'],
  ['chainLink', 'drive'],
  ['signal', 'signal'],
  ['sensorMode', 'signal'],
  ['remoteSensor', 'signal'],
  ['timerTicks', 'signal'],
  ['countTarget', 'signal'],
  ['toy', 'device'],
  ['runner', 'device'],
  ['compliant', 'device'],
  ['fire', 'device'],
  ['breakable', 'device'],
  ['appliance', 'device'],
  ['launcher', 'device'],
  ['strike', 'device'],
  ['nail', 'device'],
  ['surprise', 'device'],
  ['air', 'device'],
  ['animal', 'device'],
];
