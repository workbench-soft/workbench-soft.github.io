import { englishChapters } from '../kinetic/i18n/chapters-en.ts';
import data from './machine-curated-campaign.json' with { type: 'json' };
import type { CampaignMission } from './machine-curated-types.ts';
import { fromList } from './machine-deferred-list.ts';

export const CAMPAIGN_CHAPTERS = englishChapters.map(([title, description], index) => ({
  id: index + 1,
  title,
  description,
}));

export const CURATED_CAMPAIGN = data as CampaignMission[];
const missions = fromList(CURATED_CAMPAIGN, () => new Map(CURATED_CAMPAIGN.map((mission) => [mission.id, mission])));
export const curatedMission = (id: number) => missions().get(id);

export function nextCuratedMission(id: number): number | undefined {
  const index = CURATED_CAMPAIGN.findIndex((mission) => mission.id === id);
  return index < 0 ? undefined : CURATED_CAMPAIGN[index + 1]?.id;
}
