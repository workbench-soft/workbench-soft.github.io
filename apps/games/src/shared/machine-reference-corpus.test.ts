import { describe, expect, it } from 'vitest';
import { AUTHORED, authoredId } from './machine-authored.ts';
import { verifyAuthoredReference, REFERENCE_TICK_LIMIT } from './machine-reference-verification.ts';
import { missionSolverVersion } from './machine-mission-solver-version.ts';

describe('W02 authoritative authored reference corpus', () => {
  for (const [index, puzzle] of AUTHORED.entries()) {
    const id = authoredId(index);
    it(id + ': ' + puzzle.level.title, async () => {
      const result = await verifyAuthoredReference(id);
      // Include the version, mission, last events and final poses on failure.
      expect({ won: result.won, failure: result.won ? null : result }).toEqual({ won: true, failure: null });
      expect(result.tick).toBeGreaterThan(0);
      expect(result.tick).toBeLessThanOrEqual(REFERENCE_TICK_LIMIT);
      expect(result.solverVersion).toBe(missionSolverVersion(puzzle.level));
      expect(result.completedGoals).toHaveLength(puzzle.level.goals.length);
      expect(await verifyAuthoredReference(id)).toEqual(result);
    });
  }
});
