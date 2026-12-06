import { describe, expect, it } from 'vitest';
import { generateV2 } from './machine-v2-generator.ts';
import { v2LevelId } from './machine-v2-id.ts';
import { verifyReference } from './machine-reference-verification.ts';
import type { Authored } from './machine-puzzle-builder.ts';

function playerIdentity(puzzle: Authored) {
  const ids = new Map(puzzle.solution.map((part) => [part.id, crypto.randomUUID()]));
  for (const part of puzzle.solution) part.id = ids.get(part.id)!;
  for (const wire of puzzle.solutionWires ?? []) {
    wire[0] = ids.get(wire[0]) ?? wire[0];
    wire[1] = ids.get(wire[1]) ?? wire[1];
  }
  puzzle.solution.reverse();
  puzzle.solutionWires?.reverse();
  return puzzle;
}

describe('W06 player creation-order independence', () => {
  it('accepts all twelve patterns in four seed groups with reversed wiring and player UUIDs', async () => {
    for (let seed = 1; seed <= 48; seed++) {
      const id = v2LevelId(seed);
      const reversed = generateV2(id);
      reversed.solutionWires?.reverse();
      const wiring = await verifyReference(id, reversed);
      expect({ seed, won: wiring.won, truncated: wiring.traceTruncated }).toEqual({
        seed,
        won: true,
        truncated: false,
      });
      const player = await verifyReference(id, playerIdentity(generateV2(id)));
      expect({ seed, won: player.won, truncated: player.traceTruncated }).toEqual({
        seed,
        won: true,
        truncated: false,
      });
    }
  });
});
