import type { PrivateMissionDraft } from '../shared/machine-custom-draft.ts';
import type { PlayerAttempt } from '../shared/machine-custom-attempt-record.ts';
import { isMissionRecord, matchesMissionValue } from '../shared/machine-custom-canonical.ts';

export type CustomMissionJob = { kind: 'draft'; draft: PrivateMissionDraft } | { kind: 'attempt'; attempt: PlayerAttempt };
export type CustomMissionVerdict = { kind: 'trivial' } | { kind: 'unsolved' } | { kind: 'solved'; ticks: number };
export type CustomMissionReply = { type: 'result'; result: CustomMissionVerdict } | { type: 'error'; message: string };

export function decodeCustomMissionReply(value: unknown): CustomMissionReply {
  if (!isMissionRecord(value)) throw Error('Invalid mission worker response.');
  if (value.type === 'error' && typeof value.message === 'string' && value.message.length <= 400) {
    const reply = { type: 'error' as const, message: value.message };
    if (matchesMissionValue(value, reply)) return reply;
  }
  if (value.type === 'result' && isMissionRecord(value.result)) {
    const result = value.result;
    let verdict: CustomMissionVerdict | undefined;
    if (result.kind === 'trivial' || result.kind === 'unsolved') verdict = { kind: result.kind };
    if (
      result.kind === 'solved' &&
      typeof result.ticks === 'number' &&
      Number.isInteger(result.ticks) &&
      result.ticks >= 1 &&
      result.ticks <= 900
    )
      verdict = { kind: 'solved', ticks: result.ticks };
    if (verdict) {
      const reply = { type: 'result' as const, result: verdict };
      if (matchesMissionValue(value, reply)) return reply;
    }
  }
  throw Error('Invalid mission worker response.');
}
