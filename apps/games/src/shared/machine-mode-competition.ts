import type { Attempt, CompetitionState, Competitor, Standing } from './machine-mode-types.ts';

// Valid victory first, then fewer parts, then fewer physical ticks. Attempt
// count and build time are statistics, never a penalty.
export function compareAttempts(a: Attempt | undefined, b: Attempt | undefined): number {
  if (!a?.won || !b?.won) return Number(!!b?.won) - Number(!!a?.won);
  return a.parts - b.parts || a.ticks - b.ticks;
}

export function recordAttempt(competitor: Competitor, attempt: Attempt): Competitor {
  const best = compareAttempts(attempt, competitor.best) < 0 ? attempt : competitor.best;
  return {
    ...competitor,
    status: competitor.status === 'evaluating' ? 'building' : competitor.status,
    attempts: competitor.attempts + 1,
    last: attempt,
    best,
  };
}

// Equal results share a place; players without a valid victory share the
// place after the last winner.
export function standings(competitors: readonly Competitor[]): Standing[] {
  const sorted = competitors.toSorted(
    (a, b) => compareAttempts(a.best, b.best) || a.participantId.localeCompare(b.participantId),
  );
  const result: Standing[] = [];
  sorted.forEach((competitor, index) => {
    const previous = sorted[index - 1];
    const tied = previous && compareAttempts(previous.best, competitor.best) === 0;
    const won = !!competitor.best?.won;
    result.push({
      participantId: competitor.participantId,
      place: tied ? result[index - 1].place : index + 1,
      won,
      ...(won ? { parts: competitor.best?.parts, ticks: competitor.best?.ticks } : {}),
      attempts: competitor.attempts,
    });
  });
  return result;
}

export function roundOver(competition: CompetitionState, now: number): boolean {
  if (competition.pending.length) return false;
  if (competition.deadline !== undefined && now >= competition.deadline) return true;
  return competition.competitors.every((c) => c.status === 'finished' || c.status === 'forfeited');
}

export function updateCompetitor(
  competition: CompetitionState,
  participantId: string,
  change: (competitor: Competitor) => Competitor,
): CompetitionState {
  return {
    ...competition,
    competitors: competition.competitors.map((c) => (c.participantId === participantId ? change(c) : c)),
  };
}

// Rival progress is public; a rival blueprint is public only after the round
// or by the owner's explicit share.
export function canSeeWorld(competition: CompetitionState, viewer: string | undefined, owner: string, over: boolean) {
  return over || viewer === owner || !!competition.competitors.find((c) => c.participantId === owner)?.shared;
}
