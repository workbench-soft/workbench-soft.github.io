import { parsePlayerChallenge } from '../shared/machine-custom-player-import.ts';
import { PRIVATE_MISSION_BYTES } from '../shared/machine-custom-draft-import.ts';

export async function readPlayerChallenge(file: File) {
  if (file.size > PRIVATE_MISSION_BYTES) throw Error('Player challenge file is too large.');
  return parsePlayerChallenge(await file.text());
}
