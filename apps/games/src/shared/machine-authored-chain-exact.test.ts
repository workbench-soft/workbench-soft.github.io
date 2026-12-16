import { describe, expect, it } from 'vitest';
import { AUTHORED, authoredAt, authoredId } from './machine-authored.ts';
import { authoredLevelAt } from './machine-authored-public.ts';
import { CHAIN_EXACT } from './machine-authored-chain-exact.ts';
import { CHAIN_MISSIONS } from './machine-chain-missions.ts';
import { resolveEvidenceRoles, validEvidenceRoles } from './machine-evidence-roles.ts';
import { verifyAuthoredReference } from './machine-reference-verification.ts';

describe('W02 chain bead exact endpoint revisions', () => {
  for (const [index, puzzle] of CHAIN_EXACT.entries()) {
    it(puzzle.level.title + ': preserves IDs and binds four distinct beads', () => {
      const historic = authoredAt(-314 - index);
      expect(historic?.level.title).toBe(CHAIN_MISSIONS[index].level.title);
      expect(puzzle.solutionWires).toEqual(historic?.solutionWires);
      expect(puzzle.solution).toEqual(historic?.solution);
      expect(puzzle.level.goals[0].viaIds).toEqual(['role-chain-4']);
      expect(validEvidenceRoles(puzzle.level)).toBe(true);
      const id = authoredId(AUTHORED.indexOf(puzzle));
      expect(id).toBeLessThan(-315);
      expect(authoredLevelAt(id)?.evidenceRoles).toEqual(puzzle.level.evidenceRoles);
      const expected = new Map(
        puzzle.solution.map((part, i) => ['role-chain-' + (i + 1), part.id]),
      );
      expect(resolveEvidenceRoles(puzzle.level, [...puzzle.solution].reverse())).toEqual(expected);
      expect(resolveEvidenceRoles(puzzle.level, puzzle.solution.slice(0, 3))).toBeUndefined();
      const duplicate = puzzle.solution.map((part) => ({ ...part }));
      duplicate[3].x = duplicate[2].x;
      expect(resolveEvidenceRoles(puzzle.level, duplicate)).toBeUndefined();
    });

    it(puzzle.level.title + ': wins on the authoritative chain solver', async () => {
      const id = authoredId(AUTHORED.indexOf(puzzle));
      const result = await verifyAuthoredReference(id);
      expect(result.won).toBe(true);
      expect(result.completedGoals).toHaveLength(1);
    });
  }
});
