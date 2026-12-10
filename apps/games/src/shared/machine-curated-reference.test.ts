import { describe, expect, it } from 'vitest';
import { authoredAt } from './machine-authored.ts';
import { CURATED_CAMPAIGN } from './machine-curated-campaign.ts';
import { verifyReference } from './machine-reference-verification.ts';
import { locked } from './machine-levels.ts';

describe('C02 authoritative placement tolerance and alternative identities', () => {
  for (const mission of CURATED_CAMPAIGN) {
    it(mission.id + ': ' + mission.title, async () => {
      const puzzle = authoredAt(mission.id)!;
      const { position, angle } = mission.perturbation;
      const offsets = [
        ['x', position],
        ['x', -position],
        ['y', position],
        ['y', -position],
        ['a', angle],
        ['a', -angle],
      ] as const;
      for (const [index, part] of puzzle.solution.entries()) {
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
      }
      // Physical roles must bind real player IDs, never the private recipe IDs.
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
  }
});
