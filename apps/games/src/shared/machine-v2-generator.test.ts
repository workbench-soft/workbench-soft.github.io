import { describe, expect, it } from 'vitest';
import { generateV2, V2_MAX_ATTEMPTS } from './machine-v2-generator.ts';
import { compileV2 } from './machine-v2-compile.ts';
import { v2StructureIssue } from './machine-v2-structure.ts';
import { v2Fingerprint } from './machine-v2-fingerprint.ts';
import { V2_FRAGMENTS } from './machine-v2-fragments.ts';
import { v2LevelId, V2_COUNT } from './machine-v2-id.ts';

describe('W06 versioned graph generator', () => {
  it('is deterministic, independent of call order and caller mutation across seed boundaries', () => {
    for (const seed of [1, 2, 12, 100, 65537, V2_COUNT]) {
      const id = v2LevelId(seed);
      const original = generateV2(id);
      const changed = generateV2(id);
      changed.solution[0].x += 100;
      changed.level.parts.splice(0, 1);
      generateV2(v2LevelId(seed === 1 ? V2_COUNT : 1));
      expect(generateV2(id)).toEqual(original);
      expect(original.metadata.seed).toBe(seed);
    }
    for (const invalid of [0, -1, Infinity, NaN, -1_000_000_000.5])
      expect(() => generateV2(invalid)).toThrow('Invalid V2 mission ID');
  });
  it('fingerprints topology, rules and inventory while ignoring mere layout translations', () => {
    const { build, pattern } = compileV2(1, 0);
    const original = v2Fingerprint(pattern.id, build);
    for (const part of [...build.puzzle.level.parts, ...build.puzzle.solution]) {
      part.x += 100;
      part.y -= 50;
    }
    for (const goal of build.puzzle.level.goals) {
      goal.x += 100;
      goal.y -= 50;
    }
    expect(v2Fingerprint(pattern.id, build)).toBe(original);
    build.puzzle.level.budget++;
    expect(v2Fingerprint(pattern.id, build)).not.toBe(original);
  });
  it('bounds structural retries and retains the objective class in a deterministic nominal fallback', () => {
    const samples = Array.from({ length: 200 }, (_, i) => generateV2(v2LevelId(i + 1)));
    const fallback = samples.find((puzzle) => puzzle.metadata.fallback)!;
    expect(fallback).toBeDefined();
    expect(
      samples.every((puzzle) => puzzle.metadata.attempts >= 1 && puzzle.metadata.attempts <= V2_MAX_ATTEMPTS),
    ).toBe(true);
    expect(fallback.metadata.attempts).toBe(V2_MAX_ATTEMPTS);
    const { build, pattern } = compileV2(fallback.metadata.seed, 0);
    expect(v2StructureIssue(build)).toBeUndefined();
    expect(fallback.metadata.objectivePattern).toBe(pattern.id);
    expect(fallback.solution).toEqual(build.puzzle.solution);
    expect(fallback.metadata.fingerprint).toBe(v2Fingerprint(pattern.id, build));
    const bad = compileV2(fallback.metadata.seed, 30);
    expect(v2StructureIssue(bad.build)).toBeDefined();
  });
  it('covers distinct causal fragments and objectives with explicit typed endpoints and useful hints', () => {
    const fragments = new Set<string>();
    const patterns = new Set<string>();
    for (let seed = 1; seed <= 1000; seed++) {
      const puzzle = generateV2(v2LevelId(seed));
      puzzle.metadata.fragments.forEach((fragment) => fragments.add(fragment));
      patterns.add(puzzle.metadata.objectivePattern);
      const nodes = new Set(puzzle.metadata.graph.nodes.map((node) => node.id));
      for (const edge of puzzle.metadata.graph.edges) {
        expect(nodes.has(edge.from) && nodes.has(edge.to)).toBe(true);
      }
      for (const edge of puzzle.metadata.graph.edges.filter((item) => item.channel === 'signal'))
        expect(edge.sourcePort).toBe('signal-out');
      for (const part of puzzle.solution.filter((item) => item.delayTicks !== undefined))
        expect(puzzle.level.hint).toContain('delay ' + part.delayTicks + ' ticks');
    }
    expect([...fragments].toSorted()).toEqual(Object.keys(V2_FRAGMENTS).toSorted());
    expect(patterns.size).toBe(12);
  });
});
