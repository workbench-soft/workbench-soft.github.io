import { createCustomDraft, type PrivateMissionDraft } from '../shared/machine-custom-draft.ts';
import { PRIVATE_MISSION_BYTES } from '../shared/machine-custom-draft-import.ts';
import { decodePlayerAttempt, type PlayerAttempt } from '../shared/machine-custom-attempt-record.ts';
import { playerChallengeFromDraft } from '../shared/machine-custom-player.ts';
import { matchesMissionValue } from '../shared/machine-custom-canonical.ts';
import { readPrivateMission } from './custom-mission-draft-file.ts';

export type CustomSubmission = { schemaVersion: 1; draft: PrivateMissionDraft; attempt: PlayerAttempt };

export async function readCustomPublicationFiles(draftFile: File, attemptFile: File): Promise<CustomSubmission> {
  if (attemptFile.size > PRIVATE_MISSION_BYTES) throw Error('Player attempt file is too large.');
  const { design, options } = await readPrivateMission(draftFile);
  const draft = createCustomDraft(design, options);
  let raw: unknown;
  try {
    const text = await attemptFile.text();
    if (new TextEncoder().encode(text).length > PRIVATE_MISSION_BYTES) throw Error('File too large');
    raw = JSON.parse(text);
  } catch {
    throw Error('Invalid player attempt file.');
  }
  const attempt = decodePlayerAttempt(raw);
  if (!matchesMissionValue(attempt.challenge, playerChallengeFromDraft(draft)))
    throw Error('The attempt belongs to a different mission revision. Export a matching draft and attempt.');
  return { schemaVersion: 1, draft, attempt };
}
