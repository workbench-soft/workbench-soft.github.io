import type { CampaignMission } from '../shared/machine-curated-types.ts';
import { difficultyText, missionText } from './mission-text.ts';

/** A curated campaign mission's card text and first two hints in the shown language. */
export function campaignMissionText(mission: CampaignMission) {
  const key = (field: string) => 'campaign.' + mission.id + '.' + field;
  const list = (field: 'alternatives' | 'forbidden') =>
    mission[field].map((text, i) => missionText(key(field + '.' + i), text));
  return {
    title: missionText(key('title'), mission.title),
    twist: missionText(key('twist'), mission.twist),
    difficulty: difficultyText(mission.difficulty),
    hints: [missionText(key('hints.0'), mission.hints[0]), missionText(key('hints.1'), mission.hints[1])] as const,
    alternatives: list('alternatives'),
    forbidden: list('forbidden'),
  };
}
