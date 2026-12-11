import { describe, expect, it } from 'vitest';
import { CURATED_CIRCUIT_MISSIONS } from './machine-curated-circuits.ts';
import { authoredMissionIssue } from './machine-authored-validation.ts';
import { circuitDesign, runCircuit } from './machine-curated-circuit-fixture.ts';

// A losing run takes the full 900 ticks. One test per removed stage or link
// keeps each test to a single run instead of up to 20 in one 5 s budget.
describe.each(CURATED_CIRCUIT_MISSIONS.map((puzzle) => [puzzle.level.title, puzzle] as const))(
  'W05 curated circuit %s',
  (_title, puzzle) => {
    const design = circuitDesign(puzzle);

    it('is valid, with a deterministic reference and meaningful perturbations', () => {
      expect(authoredMissionIssue(puzzle)).toBeUndefined();
      const result = runCircuit(puzzle, circuitDesign(puzzle));
      expect(result).toMatchObject({ won: true });
      expect(runCircuit(puzzle, circuitDesign(puzzle))).toEqual(result);
      const { position, angle } = puzzle.metadata.perturbation;
      for (const direction of [-1, 1]) {
        const varied = circuitDesign(puzzle, (part) => ({
          ...part,
          x: part.x + direction * position,
          y: part.y + direction * position,
          a: part.a + direction * angle,
        }));
        expect(runCircuit(puzzle, varied)).toMatchObject({ won: true });
      }
    });

    it('loses with an empty design', () => {
      expect(runCircuit(puzzle, { parts: structuredClone(puzzle.level.parts), links: [] }).won).toBe(false);
    });

    it.each(puzzle.solution.map((part) => part.id))('loses without causal stage %s', (missing) => {
      const incomplete = {
        parts: design.parts.filter((p) => p.id !== missing),
        links: design.links.filter((l) => l.from !== missing && l.to !== missing),
      };
      expect(runCircuit(puzzle, structuredClone(incomplete)).won).toBe(false);
    });

    it.each(design.links.map((link) => link.id))('loses without link %s', (missing) => {
      const incomplete = { ...design, links: design.links.filter((l) => l.id !== missing) };
      expect(runCircuit(puzzle, structuredClone(incomplete)).won).toBe(false);
    });
  },
);
