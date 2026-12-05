// This previously unused negative range never overlaps authored or legacy V1 IDs.
// A future generator with different rules must allocate a new namespace.
export const V2_NAMESPACE = 'v2';
export const V2_GENERATOR_VERSION = 2;
export const V2_START = -1_000_000_000;
export const V2_COUNT = 1_000_000_000;
export const V2_END = V2_START - V2_COUNT + 1;
export const V2_SMOKE_COUNT = 100;

export function isV2Level(id: unknown): id is number {
  return typeof id === 'number' && Number.isSafeInteger(id) && id <= V2_START && id >= V2_END;
}

export function v2Seed(id: number): number {
  if (!isV2Level(id)) throw Error('Invalid V2 mission ID');
  return V2_START - id + 1;
}

export function v2LevelId(seed: number): number {
  if (!Number.isSafeInteger(seed) || seed < 1 || seed > V2_COUNT) throw Error('Invalid V2 seed');
  return V2_START - seed + 1;
}
