import { isMissionRecord } from '../shared/machine-custom-canonical.ts';
import { preparePlayerChallenge } from '../shared/machine-custom-player.ts';
import { decodePlayerAttempt } from '../shared/machine-custom-attempt-record.ts';
import { runPlayerAttempt } from '../shared/machine-custom-player-attempt.ts';
import { searchCustomAlternative } from '../shared/machine-custom-alternative.ts';
import type { CustomMissionOutcome } from './custom-mission-worker-protocol.ts';
import { customError } from '../shared/machine-custom-error.ts';

// Use the same canonical inputs and physics as authoritative server replay.
// Never send a private solution back as part of the local verification receipt.
export async function executeCustomMissionJob(value: unknown): Promise<CustomMissionOutcome> {
  if (!isMissionRecord(value) || Object.keys(value).length !== 2) throw customError('checker');
  if (value.kind === 'draft' && Object.hasOwn(value, 'draft')) {
    const result = await preparePlayerChallenge(value.draft);
    return result.kind === 'solved' ? { kind: 'solved', ticks: result.ticks } : { kind: result.kind };
  }
  if (value.kind === 'attempt' && Object.hasOwn(value, 'attempt')) {
    const attempt = decodePlayerAttempt(value.attempt);
    return runPlayerAttempt(attempt.challenge, attempt.placed, undefined, attempt.wires);
  }
  if (value.kind === 'search' && Object.hasOwn(value, 'attempt')) return searchCustomAlternative(value.attempt);
  throw customError('checker');
}
