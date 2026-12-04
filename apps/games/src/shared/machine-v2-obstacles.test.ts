import { describe, expect, it } from 'vitest';
import { generateV2 } from './machine-v2-generator.ts';
import { v2LevelId } from './machine-v2-id.ts';
import { v2ReferenceDesign } from './machine-v2-design.ts';
import { simulateV2Design } from './machine-v2-simulation.ts';

describe('W06 causal obstacle geometry', () => {
  it('requires physical interception after the powered launch, including shifted player placements', () => {
    const id = v2LevelId(408);
    const puzzle = generateV2(id);
    expect(puzzle.metadata.fragments).toContain('catch-barrier');
    const reference = v2ReferenceDesign(id, puzzle);
    expect(simulateV2Design(id, reference, 900).won).toBe(true);
    const missing = structuredClone(reference);
    missing.parts = missing.parts.filter((part) => part.id !== 'challenge-catch-barrier');
    expect(simulateV2Design(id, missing, 900).won).toBe(false);
    const misplaced = structuredClone(reference);
    misplaced.parts.find((part) => part.id === 'challenge-catch-barrier')!.x += 500;
    expect(simulateV2Design(id, misplaced, 900).won).toBe(false);
    for (const [dx, dy] of [
      [2, 0],
      [-2, 0],
      [0, 2],
      [0, -2],
    ])
      expect(simulateV2Design(id, v2ReferenceDesign(id, puzzle, dx, dy), 900).won).toBe(true);
  });
});
