import { createPlayerAttempt, parsePlayerSession } from '../shared/machine-custom-attempt-record.ts';
import { PRIVATE_MISSION_BYTES } from '../shared/machine-custom-draft-import.ts';
import type { PlayerChallenge } from '../shared/machine-custom-player.ts';
import type { Part } from '../shared/machine.ts';
import type { ReferenceWire } from '../shared/machine-puzzle-builder.ts';
import { downloadMissionJson } from './custom-mission-download.ts';
import { customError } from '../shared/machine-custom-error.ts';

export async function readPlayerSession(file: File) {
  if (file.size > PRIVATE_MISSION_BYTES) throw customError('tooLarge');
  return parsePlayerSession(await file.text());
}

export function downloadPlayerAttempt(
  challenge: PlayerChallenge,
  placed: readonly Part[],
  wires: readonly ReferenceWire[] = [],
) {
  const attempt = createPlayerAttempt(challenge, placed, wires);
  downloadMissionJson(attempt, attempt.challenge.level.title, '.player-attempt.json');
}
