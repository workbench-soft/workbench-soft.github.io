import { describe, expect, it } from 'vitest';
import { authoredAt } from './machine-authored.ts';
import { CURATED_CAMPAIGN } from './machine-curated-campaign.ts';
import { verifyReference } from './machine-reference-verification.ts';
import { locked } from './machine-levels.ts';

// One test per solution part: a mission ran up to 49 verifications in one
// test, 4.8 s for -185 under suite load against the 5 s timeout.
describe.each(CURATED_CAMPAIGN.map((mission) => [mission.id + ': ' + mission.title, mission] as const))(
  'C02 authoritative placement tolerance and alternative identities, %s',
  (_name, mission) => {
    const puzzle = authoredAt(mission.id)!;
    const parts = puzzle.solution.map((part, index) => [part.kind + ' #' + index, index] as const);

    it.each(parts)('accepts the %s moved within tolerance', async (_part, index) => {
      const { position, angle } = mission.perturbation;
      const offsets = [
        ['x', position],
        ['x', -position],
        ['y', position],
        ['y', -position],
        ['a', angle],
        ['a', -angle],
      ] as const;
      const part = puzzle.solution[index];
      // An adjustable locked part only moves along the freedom its level gives it.
      const dof = puzzle.level.adjustable?.find((rule) => rule.partId === part.id)?.dof;
      for (const [property, delta] of offsets) {
        if (dof && (dof === 'rotate') !== (property === 'a')) continue;
        const alternative = structuredClone(puzzle);
        alternative.solution[index][property] += delta;
        const result = await verifyReference(mission.id, alternative);
        expect({ part: part.kind, property, delta, won: result.won, failure: result.won ? null : result }).toEqual({
          part: part.kind,
          property,
          delta,
          won: true,
          failure: null,
        });
      }
    });

    // Physical roles must bind real player IDs, never the private recipe IDs.
    it('accepts player IDs in place of the recipe IDs', async () => {
      const alternative = structuredClone(puzzle);
      const rename = new Map(
        alternative.solution.map((part, index) => [part.id, locked(part.id) ? part.id : 'player-' + index]),
      );
      alternative.solution = alternative.solution.map((part) => ({ ...part, id: rename.get(part.id)! }));
      alternative.solutionWires = alternative.solutionWires?.map(([from, to, port]) =>
        port
          ? [rename.get(from) ?? from, rename.get(to) ?? to, port]
          : [rename.get(from) ?? from, rename.get(to) ?? to],
      );
      expect((await verifyReference(mission.id, alternative)).won).toBe(true);
    });
  },
);
