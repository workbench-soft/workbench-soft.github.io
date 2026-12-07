import { isMissionRecord } from '../shared/machine-custom-canonical.ts';
import { preparePlayerChallenge } from '../shared/machine-custom-player.ts';
import { decodePlayerAttempt } from '../shared/machine-custom-attempt-record.ts';
import { runPlayerAttempt } from '../shared/machine-custom-player-attempt.ts';
import type { CustomMissionVerdict } from './custom-mission-worker-protocol.ts';

// Use the same canonical inputs and physics as authoritative server replay.
// Never send a private solution back as part of the local verification receipt.
export async function executeCustomMissionJob(value: unknown): Promise<CustomMissionVerdict> {
  if (!isMissionRecord(value) || Object.keys(value).length !== 2) throw Error('Invalid mission worker job.');
  if (value.kind === 'draft' && Object.hasOwn(value, 'draft')) {
    const result = await preparePlayerChallenge(value.draft);
    return result.kind === 'solved' ? { kind: 'solved', ticks: result.ticks } : { kind: result.kind };
  }
  if (value.kind === 'attempt' && Object.hasOwn(value, 'attempt')) {
    const attempt = decodePlayerAttempt(value.attempt);
    return runPlayerAttempt(attempt.challenge, attempt.placed);
  }
  throw Error('Invalid mission worker job.');
}
