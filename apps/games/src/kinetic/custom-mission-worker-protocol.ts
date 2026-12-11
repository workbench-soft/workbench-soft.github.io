import type { PrivateMissionDraft } from '../shared/machine-custom-draft.ts';
import type { PlayerAttempt } from '../shared/machine-custom-attempt-record.ts';
import { isMissionRecord, matchesMissionValue } from '../shared/machine-custom-canonical.ts';

import type { CustomMissionSearchVerdict } from '../shared/machine-custom-alternative.ts';
import { CUSTOM_SEARCH_LIMIT } from '../shared/machine-custom-search-candidates.ts';
import { CUSTOM_DRAFT_TICK_LIMIT } from '../shared/machine-custom-time.ts';
import { customError } from '../shared/machine-custom-error.ts';

export type CustomMissionVerificationJob =
  | { kind: 'draft'; draft: PrivateMissionDraft }
  | { kind: 'attempt'; attempt: PlayerAttempt };
export type CustomMissionSearchJob = { kind: 'search'; attempt: PlayerAttempt };
export type CustomMissionJob = CustomMissionVerificationJob | CustomMissionSearchJob;
export type CustomMissionVerdict = { kind: 'trivial' } | { kind: 'unsolved' } | { kind: 'solved'; ticks: number };
export type CustomMissionOutcome = CustomMissionVerdict | CustomMissionSearchVerdict;
export type CustomMissionReply = { type: 'result'; result: CustomMissionOutcome } | { type: 'error'; message: string };

function validTicks(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= CUSTOM_DRAFT_TICK_LIMIT;
}

export function decodeCustomMissionReply(value: unknown): CustomMissionReply {
  if (!isMissionRecord(value)) throw customError('checker');
  if (value.type === 'error' && typeof value.message === 'string' && value.message.length <= 400) {
    const reply = { type: 'error' as const, message: value.message };
    if (matchesMissionValue(value, reply)) return reply;
  }
  if (value.type === 'result' && isMissionRecord(value.result)) {
    const result = value.result;
    let verdict: CustomMissionOutcome | undefined;
    if (result.kind === 'trivial' || result.kind === 'unsolved') verdict = { kind: result.kind };
    if (result.kind === 'no-alternative' || result.kind === 'search-trivial') verdict = { kind: result.kind };
    if (result.kind === 'solved' && validTicks(result.ticks)) verdict = { kind: 'solved', ticks: result.ticks };
    if (
      result.kind === 'alternative' &&
      validTicks(result.ticks) &&
      typeof result.candidateIndex === 'number' &&
      Number.isInteger(result.candidateIndex) &&
      result.candidateIndex >= 0 &&
      result.candidateIndex < CUSTOM_SEARCH_LIMIT
    )
      verdict = { kind: 'alternative', candidateIndex: result.candidateIndex, ticks: result.ticks };
    if (verdict) {
      const reply = { type: 'result' as const, result: verdict };
      if (matchesMissionValue(value, reply)) return reply;
    }
  }
  throw customError('checker');
}
