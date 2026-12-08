import { downloadMissionJson } from './custom-mission-download.ts';
import type { PlayerChallenge } from '../shared/machine-custom-player.ts';
import type { PrivateMissionDraft } from '../shared/machine-custom-draft.ts';
import { PRIVATE_MISSION_BYTES, parsePrivateMission } from '../shared/machine-custom-draft-import.ts';

export async function readPrivateMission(file: File) {
  if (file.size > PRIVATE_MISSION_BYTES) throw Error('Private mission file is too large.');
  return parsePrivateMission(await file.text());
}

export function downloadPrivateMission(draft: PrivateMissionDraft) {
  downloadMissionJson(draft, draft.level.title, '.private-mission.json');
}

export function downloadPlayerMission(challenge: PlayerChallenge) {
  downloadMissionJson(challenge, challenge.level.title, '.player-mission.json');
}
