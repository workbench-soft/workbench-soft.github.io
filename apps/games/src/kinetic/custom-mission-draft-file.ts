import type { PlayerChallenge } from '../shared/machine-custom-player.ts';
import type { PrivateMissionDraft } from '../shared/machine-custom-draft.ts';
import { PRIVATE_MISSION_BYTES, parsePrivateMission } from '../shared/machine-custom-draft-import.ts';

export async function readPrivateMission(file: File) {
  if (file.size > PRIVATE_MISSION_BYTES) throw Error('Private mission file is too large.');
  return parsePrivateMission(await file.text());
}

function downloadMission(value: PrivateMissionDraft | PlayerChallenge, suffix: string) {
  const data = new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(data);
  const anchor = document.createElement('a');
  anchor.href = url;
  const name = value.level.title.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64) || 'mission';
  anchor.download = name + suffix;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadPrivateMission(draft: PrivateMissionDraft) {
  downloadMission(draft, '.private-mission.json');
}

export function downloadPlayerMission(challenge: PlayerChallenge) {
  downloadMission(challenge, '.player-mission.json');
}
