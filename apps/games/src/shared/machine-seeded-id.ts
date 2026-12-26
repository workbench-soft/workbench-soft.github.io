import { isV2Level, v2Seed } from './machine-v2-id.ts';
import { isV3Level, v3Seed } from './machine-v3-id.ts';

/** A board that a generator with its own seed numbers builds: V2 circuits or V3 walls. */
export const isSeededLevel = (id: unknown): id is number => isV2Level(id) || isV3Level(id);

/** The seed a player sees, or null for a mission without one. */
export const levelSeed = (id: number): number | null =>
  isV2Level(id) ? v2Seed(id) : isV3Level(id) ? v3Seed(id) : null;
