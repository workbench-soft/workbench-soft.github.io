import { authoredAt } from './machine-authored.ts';
import type { ChapterId, CuratedMission, MissionDifficulty } from './machine-curated-types.ts';

export function legacyMission(
  id: number,
  chapter: ChapterId,
  difficulty: MissionDifficulty,
  concepts: string[],
  twist: string,
  idea: string,
  direction: string,
): CuratedMission {
  const puzzle = authoredAt(id);
  if (!puzzle) throw Error('Unknown legacy campaign mission ' + id);
  return {
    ...puzzle,
    metadata: {
      chapter,
      difficulty,
      concepts,
      twist,
      estimateMinutes: { Foundation: 3, Apprentice: 5, Engineer: 8, Inventor: 12, Master: 18 }[difficulty],
      hints: [idea, direction, puzzle.level.hint ?? puzzle.level.description],
      alternatives: ['Any placement and connections satisfying every visible objective and causal rule are valid.'],
      forbidden: ['An empty design or a missing required connection cannot complete this mission.'],
      perturbation: { position: 4, angle: 0.03 },
    },
  };
}
