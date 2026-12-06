import { describe, expect, it } from 'vitest';
import { generateV2 } from './machine-v2-generator.ts';
import { v2LevelId } from './machine-v2-id.ts';
import { v2RecommendationKey } from './machine-v2-recommendation-key.ts';
import { sampleV2Seeds } from './machine-v2-sample.ts';

describe('W06 recommendation diversity independent of exact rule identity', () => {
  it('deduplicates duration-only variants while preserving their different exact fingerprints', () => {
    const first = generateV2(v2LevelId(1));
    const later = generateV2(v2LevelId(121));
    expect(first.metadata.fingerprint).not.toBe(later.metadata.fingerprint);
    expect(v2RecommendationKey(first)).toBe(v2RecommendationKey(later));
    const seeds = sampleV2Seeds();
    expect(seeds).toContain(1);
    expect(seeds).not.toContain(121);
    const loads = seeds
      .map((seed) => generateV2(v2LevelId(seed)))
      .filter((puzzle) => puzzle.metadata.objectivePattern === 'resisting-load');
    expect(loads).toHaveLength(1);
  });

  it('ignores node settings and canonicalizes graph, concepts and inventory ordering', () => {
    const puzzle = generateV2(v2LevelId(1));
    const equivalent = structuredClone(puzzle);
    equivalent.metadata = {
      ...equivalent.metadata,
      concepts: equivalent.metadata.concepts.toReversed(),
      graph: {
        nodes: equivalent.metadata.graph.nodes
          .map((node) => ({ ...node, settings: { delayTicks: 600, switchOn: false } }))
          .toReversed(),
        edges: equivalent.metadata.graph.edges.toReversed(),
      },
    };
    equivalent.level.inventory = Object.fromEntries(Object.entries(equivalent.level.inventory ?? {}).toReversed());
    expect(v2RecommendationKey(equivalent)).toBe(v2RecommendationKey(puzzle));
  });

  it('retains changes to causal edges, concepts and resource constraints', () => {
    const puzzle = generateV2(v2LevelId(1));
    const key = v2RecommendationKey(puzzle);
    const disconnected = structuredClone(puzzle);
    disconnected.metadata = { ...disconnected.metadata, graph: { ...disconnected.metadata.graph, edges: [] } };
    expect(v2RecommendationKey(disconnected)).not.toBe(key);
    const constrained = structuredClone(puzzle);
    constrained.level.budget++;
    expect(v2RecommendationKey(constrained)).not.toBe(key);
    const anotherConcept = structuredClone(puzzle);
    anotherConcept.metadata = {
      ...anotherConcept.metadata,
      concepts: [...anotherConcept.metadata.concepts, 'new-concept'],
    };
    expect(v2RecommendationKey(anotherConcept)).not.toBe(key);
  });
});
