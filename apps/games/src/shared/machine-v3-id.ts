import { V2_END } from './machine-v2-id.ts';

// Wall boards follow the last V2 seed, so no published ID changes its meaning.
export const V3_NAMESPACE = 'v3';
export const V3_GENERATOR_VERSION = 3;
export const V3_START = V2_END - 1;
/** Every number is one distinct board of the catalogue in machine-v3-shape.ts, and a test solves each one. */
export const V3_COUNT = 324;
export const V3_END = V3_START - V3_COUNT + 1;

export function isV3Level(id: unknown): id is number {
  return typeof id === 'number' && Number.isSafeInteger(id) && id <= V3_START && id >= V3_END;
}

export function v3Seed(id: number): number {
  if (!isV3Level(id)) throw Error('v3-id-invalid');
  return V3_START - id + 1;
}

export function v3LevelId(seed: number): number {
  if (!Number.isSafeInteger(seed) || seed < 1 || seed > V3_COUNT) throw Error('v3-seed-invalid');
  return V3_START - seed + 1;
}
