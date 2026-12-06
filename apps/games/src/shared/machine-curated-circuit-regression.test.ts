import { describe, expect, it } from 'vitest';
import { CURATED_CIRCUIT_MISSIONS } from './machine-curated-circuits.ts';
import { authoredMissionIssue } from './machine-authored-validation.ts';
import { circuitDesign, runCircuit } from './machine-curated-circuit-fixture.ts';

describe('W05 curated timing, logic, hybrid and master missions', () => {
  for (const puzzle of CURATED_CIRCUIT_MISSIONS) {
    it(puzzle.level.title + ': valid, deterministic reference and meaningful perturbations', () => {
      expect(authoredMissionIssue(puzzle)).toBeUndefined();
      const design = circuitDesign(puzzle);
      const result = runCircuit(puzzle, design);
      expect(result).toMatchObject({ won: true });
      expect(runCircuit(puzzle, design)).toEqual(result);
      const { position, angle } = puzzle.metadata.perturbation;
      for (const direction of [-1, 1]) {
        const varied = circuitDesign(puzzle, (part) => ({
          ...part,
          x: part.x + direction * position,
          y: part.y + direction * position,
          a: part.a + direction * angle,
        }));
        expect(runCircuit(puzzle, varied)).toMatchObject({
          won: true,
        });
      }
    });

    it(puzzle.level.title + ': empty designs and every missing causal stage or link lose', () => {
      expect(runCircuit(puzzle, { parts: structuredClone(puzzle.level.parts), links: [] }).won).toBe(false);
      const design = circuitDesign(puzzle);
      for (const missing of puzzle.solution) {
        const incomplete = {
          parts: design.parts.filter((p) => p.id !== missing.id),
          links: design.links.filter((l) => l.from !== missing.id && l.to !== missing.id),
        };
        expect({ missing: missing.id, result: runCircuit(puzzle, incomplete) }).toMatchObject({
          result: { won: false },
        });
      }
      for (const missing of design.links) {
        const incomplete = { ...design, links: design.links.filter((l) => l.id !== missing.id) };
        expect({ missing, result: runCircuit(puzzle, incomplete) }).toMatchObject({ result: { won: false } });
      }
    });
  }
});
