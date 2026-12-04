import { afterEach, describe, expect, it, vi } from 'vitest';
import * as generator from './machine-v2-generator.ts';
import { v2LevelId, V2_COUNT } from './machine-v2-id.ts';
import { sampleV2Seeds } from './machine-v2-sample.ts';
import { V2_RECOMMENDED_SEEDS } from './machine-v2-recommendations.ts';
import { verifyGeneratedReference } from './machine-generated-reference.ts';
import { v2RecommendationKey } from './machine-v2-recommendation-key.ts';

afterEach(() => vi.restoreAllMocks());

describe('W06 bounded semantic recommendations', () => {
  it('recommends 100 distinct causal designs in reproducible seed order', () => {
    const seeds = sampleV2Seeds();
    expect(seeds).toHaveLength(100);
    expect(seeds[0]).toBe(1);
    expect(seeds).toEqual(seeds.toSorted((a, b) => a - b));
    expect(sampleV2Seeds()).toEqual(seeds);
    expect(seeds).toEqual(V2_RECOMMENDED_SEEDS);
    const puzzles = seeds.map((seed) => generator.generateV2(v2LevelId(seed)));
    const fingerprints = puzzles.map((puzzle) => puzzle.metadata.fingerprint);
    expect(new Set(fingerprints).size).toBe(100);
    expect(new Set(puzzles.map(v2RecommendationKey)).size).toBe(100);
    expect(seeds.some((seed) => seed > 100)).toBe(true);
  });

  it('verifies every pinned recommendation with the authoritative solver', async () => {
    for (const seed of V2_RECOMMENDED_SEEDS) {
      const result = await verifyGeneratedReference(v2LevelId(seed));
      expect({ seed, won: result.won, traceTruncated: result.traceTruncated }).toEqual({
        seed,
        won: true,
        traceTruncated: false,
      });
    }
  }, 60_000);

  it('honors explicit starts and never wraps the end of the published seed range', () => {
    const seeds = sampleV2Seeds(12, 500);
    expect(seeds[0]).toBe(500);
    expect(seeds.every((seed) => seed >= 500 && seed <= V2_COUNT)).toBe(true);
    expect(sampleV2Seeds(12, 500)).toEqual(seeds);
    expect(sampleV2Seeds(1, V2_COUNT)).toEqual([V2_COUNT]);
    expect(() => sampleV2Seeds(2, V2_COUNT)).toThrow('within 1 candidates');
  });

  it('fails after a fixed candidate budget when every candidate has the same meaning', () => {
    const puzzle = generator.generateV2(v2LevelId(1));
    const generate = vi.spyOn(generator, 'generateV2').mockReturnValue(puzzle);
    expect(() => sampleV2Seeds(2)).toThrow('1 of 2 distinct missions within 128 candidates');
    expect(generate).toHaveBeenCalledTimes(128);
    expect(generate).toHaveBeenLastCalledWith(v2LevelId(128));
  });

  it('rejects invalid sizes and seed addresses before generating candidates', () => {
    const generate = vi.spyOn(generator, 'generateV2');
    for (const count of [0, -1, 1.5, 101, NaN, Infinity]) expect(() => sampleV2Seeds(count)).toThrow('sample size');
    for (const seed of [0, -1, 1.5, V2_COUNT + 1, NaN, Infinity])
      expect(() => sampleV2Seeds(1, seed)).toThrow('Invalid V2 seed');
    expect(generate).not.toHaveBeenCalled();
  });
});
