import { decodePlayerAttempt } from './machine-custom-attempt-record.ts';
import { playerDesign } from './machine-custom-player-attempt.ts';
import { mechanicalRunIssue } from './machine-run-validation.ts';
import { solveCustomLevel } from './machine-custom-draft-verify.ts';
import { customSearchCandidates, supportsCustomSearch } from './machine-custom-search-candidates.ts';

export type CustomMissionSearchVerdict =
  | { kind: 'alternative'; candidateIndex: number; ticks: number }
  | { kind: 'no-alternative' }
  | { kind: 'search-trivial' };

export async function searchCustomAlternative(
  input: unknown,
  signal?: AbortSignal,
): Promise<CustomMissionSearchVerdict> {
  signal?.throwIfAborted();
  const { challenge, placed, wires } = decodePlayerAttempt(input);
  const candidates = customSearchCandidates(challenge, placed);
  if (wires || !supportsCustomSearch(challenge, placed))
    throw Error('Nearby search requires one support part in a small delivery scene.');
  const initial = playerDesign(challenge, []);
  const initialIssue = mechanicalRunIssue(initial, -1);
  if (initialIssue) throw Error(initialIssue);
  if ((await solveCustomLevel(challenge.level, initial, signal, challenge.maxTicks)) !== undefined)
    return { kind: 'search-trivial' };
  for (const [candidateIndex, candidate] of candidates.entries()) {
    signal?.throwIfAborted();
    const design = playerDesign(challenge, [candidate]);
    if (mechanicalRunIssue(design, -1)) continue;
    const ticks = await solveCustomLevel(challenge.level, design, signal, challenge.maxTicks);
    signal?.throwIfAborted();
    if (ticks !== undefined) return { kind: 'alternative', candidateIndex, ticks };
  }
  return { kind: 'no-alternative' };
}
