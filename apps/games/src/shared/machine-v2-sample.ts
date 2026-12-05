import { generateV2 } from './machine-v2-generator.ts';
import { v2LevelId, V2_COUNT } from './machine-v2-id.ts';
import { v2RecommendationKey } from './machine-v2-recommendation-key.ts';

export const V2_SAMPLE_LIMIT = 100;
export const V2_SAMPLE_SEARCH_FACTOR = 64;

// Recommendations skip the same causal design, including timing-only variants.
// Exact rule fingerprints and the solver regression corpus remain unchanged.
export function sampleV2Seeds(count = V2_SAMPLE_LIMIT, startSeed = 1): number[] {
  if (!Number.isSafeInteger(count) || count < 1 || count > V2_SAMPLE_LIMIT) throw Error('Invalid V2 sample size');
  v2LevelId(startSeed);
  const budget = Math.min(count * V2_SAMPLE_SEARCH_FACTOR, V2_COUNT - startSeed + 1);
  const designs = new Set<string>();
  const seeds: number[] = [];
  for (let offset = 0; offset < budget && seeds.length < count; offset++) {
    const seed = startSeed + offset;
    const key = v2RecommendationKey(generateV2(v2LevelId(seed)));
    if (designs.has(key)) continue;
    designs.add(key);
    seeds.push(seed);
  }
  if (seeds.length !== count)
    throw Error(
      `V2 sample found ${seeds.length} of ${count} distinct missions within ${budget} candidates from seed ${startSeed}`,
    );
  return seeds;
}
