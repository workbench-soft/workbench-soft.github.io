import { curatedMission } from '../shared/machine-curated-campaign.ts';
import { FIRST_CAMPAIGN } from '../shared/machine-campaign.ts';
import { getLevel } from '../shared/machine-levels.ts';
import type { Level } from '../shared/machine-level-types.ts';
import { isPowerLevel } from '../shared/machine-power-remix-builder.ts';
import { REMIX_START } from '../shared/machine-remix-builder.ts';
import { isV2Level } from '../shared/machine-v2-id.ts';
import { missionText } from './mission-text.ts';
import { isV3Level } from '../shared/machine-v3-id.ts';
import { v3LevelText } from './mission-v3-text.ts';
import { v2LevelText } from './mission-v2-text.ts';
import { campaignText, powerText, remixText, stored, type LevelText } from './mission-generated-text.ts';
export type { LevelText } from './mission-generated-text.ts';

/** A listed revision carries the campaign title, not the registry title that tells it from the earlier mission. */
function authoredLevelText(index: number, level: Level): LevelText {
  const mission = curatedMission(index);
  const text = stored('authored.' + index, level);
  return mission?.replaces === undefined
    ? text
    : { ...text, title: missionText('campaign.' + mission.id + '.title', mission.title) };
}

/** A mission's title, brief, hint and difficulty in the shown language. */
export function levelText(index: number, level: Level): LevelText {
  if (isV2Level(index)) return v2LevelText(index, level);
  if (isV3Level(index)) return v3LevelText(index, level);
  if (isPowerLevel(index)) return powerText(index, level);
  if (index < -1) return authoredLevelText(index, level);
  if (index < FIRST_CAMPAIGN) return stored('classic.' + index, level);
  return index >= REMIX_START ? remixText(index, level) : campaignText(level);
}

/** A stored mission title for a selector option; generated options keep their label. */
export const optionTitle = (id: number, label: string) =>
  missionText((id < -1 ? 'authored.' : 'classic.') + id + '.title', label);

/** The shown title of a mission, or undefined for the free workshop. */
export function missionTitle(index: number): string | undefined {
  const level = getLevel(index);
  return level && levelText(index, level).title;
}
