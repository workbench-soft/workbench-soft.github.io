import { describe, expect, it } from 'vitest';
import { AUTHORED, authoredId } from './machine-authored.ts';
import { exactLegacyVariant } from './machine-legacy-exact-variant.ts';

const suffix = ' — exact route';

describe('W02 append-only exact legacy revisions', () => {
  it('covers every uniquely resolvable legacy route and records explicit exceptions', () => {
    const variants = new Map(
      AUTHORED.filter(({ level }) => level.title.endsWith(suffix)).map((puzzle) => [puzzle.level.title, puzzle]),
    );
    const unresolved: number[] = [];
    const unexpectedVariants: string[] = [];
    for (const [index, puzzle] of AUTHORED.entries()) {
      if (
        puzzle.level.title.endsWith(suffix) ||
        puzzle.level.evidenceRoles !== undefined ||
        !puzzle.level.goals.some(
          (goal) => goal.via !== undefined && goal.viaIds === undefined && goal.evidence === undefined,
        )
      )
        continue;
      const variant = exactLegacyVariant(puzzle);
      if (!variant) {
        if (variants.has(puzzle.level.title + suffix)) unexpectedVariants.push(puzzle.level.title + suffix);
        unresolved.push(authoredId(index));
        continue;
      }
      expect(variants.get(variant.level.title)).toEqual(variant);
      expect(variant.solution).toEqual(puzzle.solution);
      expect(variant.solutionWires).toEqual(puzzle.solutionWires);
      expect(variant.solutionEvents).toEqual(puzzle.solutionEvents);
    }
    expect(unresolved).toEqual([-5, -165, -314, -315]);
    expect(unexpectedVariants).toEqual([]);
    for (const title of ['Air-powered delivery', 'Valve-controlled lift', 'High-pressure supply']) {
      expect(AUTHORED.find((puzzle) => puzzle.level.title === title)?.level.goals[0].evidence).toBeDefined();
    }
  });
});
