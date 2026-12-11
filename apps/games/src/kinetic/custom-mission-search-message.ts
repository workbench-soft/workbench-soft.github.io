import type { PlayerAttempt } from '../shared/machine-custom-attempt-record.ts';
import { customSearchCandidates } from '../shared/machine-custom-search-candidates.ts';
import { runCustomMissionWorker } from './custom-mission-worker-client.ts';
import { customError } from '../shared/machine-custom-error.ts';
import { fill } from './i18n/define.ts';
import { customSearchCopy } from './custom-search-copy.ts';

export async function nearbySearchMessage(attempt: PlayerAttempt, signal: AbortSignal) {
  const result = await runCustomMissionWorker({ kind: 'search', attempt }, signal);
  const copy = customSearchCopy();
  if (result.kind === 'search-trivial') return copy.trivial;
  if (result.kind === 'no-alternative') return copy.none;
  const candidate = customSearchCandidates(attempt.challenge, attempt.placed)[result.candidateIndex];
  if (!candidate) throw customError('checker');
  return fill(copy.found, { x: candidate.x, y: candidate.y, ticks: result.ticks });
}
