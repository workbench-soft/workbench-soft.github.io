import { describe, expect, it } from 'vitest';
import { CURATED_PHYSICAL_MISSIONS } from './machine-curated-physical.ts';
import { authoredMissionIssue } from './machine-authored-validation.ts';
import { runPhysical } from './machine-curated-physical-test-runner.ts';

describe('W05 physical curated campaign', () => {
  it('provides thirty individually specified puzzles across six physical chapters', () => {
    expect(CURATED_PHYSICAL_MISSIONS).toHaveLength(30);
    expect(new Set(CURATED_PHYSICAL_MISSIONS.map(({ metadata }) => metadata.chapter))).toEqual(
      new Set([1, 2, 3, 4, 5, 6]),
    );
    expect(new Set(CURATED_PHYSICAL_MISSIONS.map(({ metadata }) => metadata.twist)).size).toBe(30);
  });

  for (const puzzle of CURATED_PHYSICAL_MISSIONS) {
    describe('Mission: ' + puzzle.level.title, () => {
      it('has legal content and a repeatable complete physical reference', () => {
        expect(authoredMissionIssue(puzzle)).toBeUndefined();
        const result = runPhysical(puzzle);
        expect({ won: result.won, failure: result.won ? undefined : result }).toEqual({
          won: true,
          failure: undefined,
        });
        expect(result.goals).toHaveLength(puzzle.level.goals.length);
        expect(result.trace.truncated).toBe(false);
        expect(runPhysical(puzzle)).toEqual(result);
      });

      it('rejects an empty scene and every missing reference component or connection', () => {
        expect(runPhysical(puzzle, []).won).toBe(false);
        for (const part of puzzle.solution) {
          const result = runPhysical(
            puzzle,
            puzzle.solution.filter((other) => other.id !== part.id),
          );
          expect({ part: part.id, won: result.won }).toEqual({ part: part.id, won: false });
        }
        for (const [index, wire] of (puzzle.solutionWires ?? []).entries()) {
          expect({ wire, won: runPhysical(puzzle, puzzle.solution, index).won }).toEqual({ wire, won: false });
        }
      });

      it('accepts independent position and rotation perturbations of every placed part', () => {
        const { position, angle } = puzzle.metadata.perturbation;
        const offsets = [
          { x: position },
          { x: -position },
          { y: position },
          { y: -position },
          { a: angle },
          { a: -angle },
        ];
        for (const [index, part] of puzzle.solution.entries()) {
          for (const offset of offsets) {
            const solution = puzzle.solution.map((entry) => ({ ...entry }));
            for (const [key, delta] of Object.entries(offset)) solution[index][key as 'x' | 'y' | 'a'] += delta;
            expect({ part: part.id, offset, won: runPhysical(puzzle, solution).won }).toEqual({
              part: part.id,
              offset,
              won: true,
            });
          }
        }
      });

      it('binds player-created IDs without requiring reference IDs', () => {
        const renamed = structuredClone(puzzle);
        const names = new Map(renamed.solution.map((part, index) => [part.id, 'player-part-' + index]));
        renamed.solution = renamed.solution.map((part) => ({ ...part, id: names.get(part.id)! }));
        renamed.solutionWires = renamed.solutionWires?.map(([from, to, port]) =>
          port ? [names.get(from) ?? from, names.get(to) ?? to, port] : [names.get(from) ?? from, names.get(to) ?? to],
        );
        expect(runPhysical(renamed).won).toBe(true);
      });
    });
  }
});
