import { createCustomDraft, type PrivateMissionDraft } from '../shared/machine-custom-draft.ts';
import { PRIVATE_MISSION_BYTES } from '../shared/machine-custom-draft-import.ts';
import { decodePlayerAttempt, type PlayerAttempt } from '../shared/machine-custom-attempt-record.ts';
import { playerChallengeFromDraft } from '../shared/machine-custom-player.ts';
import { matchesMissionValue } from '../shared/machine-custom-canonical.ts';
import { readPrivateMission } from './custom-mission-draft-file.ts';
import { customError } from '../shared/machine-custom-error.ts';

export type CustomSubmission = { schemaVersion: 1; draft: PrivateMissionDraft; attempt: PlayerAttempt };

export async function readCustomPublicationFiles(draftFile: File, attemptFile: File): Promise<CustomSubmission> {
  if (attemptFile.size > PRIVATE_MISSION_BYTES) throw customError('tooLarge');
  const { design, options } = await readPrivateMission(draftFile);
  const draft = createCustomDraft(design, options);
  let raw: unknown;
  try {
    const text = await attemptFile.text();
    if (new TextEncoder().encode(text).length > PRIVATE_MISSION_BYTES) throw customError('tooLarge');
    raw = JSON.parse(text);
  } catch {
    throw customError('file');
  }
  const attempt = decodePlayerAttempt(raw);
  if (!matchesMissionValue(attempt.challenge, playerChallengeFromDraft(draft))) throw customError('attemptMismatch');
  return { schemaVersion: 1, draft, attempt };
}
