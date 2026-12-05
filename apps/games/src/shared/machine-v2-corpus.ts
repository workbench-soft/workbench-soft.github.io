import { V2_COUNT } from './machine-v2-id.ts';

export const V2_CORPUS_LIMIT = 1000;

// Small consecutive strata exercise pattern selection; hashed strata cover the
// entire published seed interval, including both boundaries and large seeds.
export function v2CorpusSeeds(count: number): number[] {
  if (!Number.isSafeInteger(count) || count < 1 || count > V2_CORPUS_LIMIT) throw Error('Invalid V2 corpus size');
  const seeds = new Set<number>();
  const add = (seed: number) => {
    if (seeds.size < count) seeds.add(seed);
  };
  add(1);
  add(V2_COUNT);
  add(408); // Physical delivery through the causal receiver barrier.
  for (let seed = 2; seed <= Math.min(49, count); seed++) add(seed);
  for (let i = 1; seeds.size < count && i <= V2_CORPUS_LIMIT * 4; i++)
    add(((Math.imul(i, 0x9e3779b1) >>> 0) % V2_COUNT) + 1);
  if (seeds.size !== count) throw Error('V2 corpus sampling budget exhausted');
  return [...seeds];
}
