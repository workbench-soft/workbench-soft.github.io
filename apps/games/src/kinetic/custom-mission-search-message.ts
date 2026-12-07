import type { PlayerAttempt } from '../shared/machine-custom-attempt-record.ts';
import { customSearchCandidates } from '../shared/machine-custom-search-candidates.ts';
import { runCustomMissionWorker } from './custom-mission-worker-client.ts';

export async function nearbySearchMessage(attempt: PlayerAttempt, signal: AbortSignal) {
  const result = await runCustomMissionWorker({ kind: 'search', attempt }, signal);
  if (result.kind === 'search-trivial') return 'Invalid challenge: the starting scene already wins.';
  if (result.kind === 'no-alternative') return 'No solution in this limited nearby search. Other solutions may exist.';
  const candidate = customSearchCandidates(attempt.challenge, attempt.placed)[result.candidateIndex];
  if (!candidate) throw Error('Nearby search returned an invalid candidate.');
  return (
    'Nearby solution found at (' +
    candidate.x +
    ', ' +
    candidate.y +
    ') in ' +
    result.ticks +
    ' ticks. Edit your support part to try it; your construction is unchanged.'
  );
}
