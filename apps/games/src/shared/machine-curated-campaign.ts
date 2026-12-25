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
const missions = fromList(
  CURATED_CAMPAIGN,
  () =>
    new Map(
      CURATED_CAMPAIGN.flatMap((mission) =>
        [mission.id, mission.replaces].flatMap((id) => (id === undefined ? [] : [[id, mission] as const])),
      ),
    ),
);
/** The campaign entry of a mission, also for the ID of the mission it replaced. */
export const curatedMission = (id: number) => missions().get(id);
/** The ID the campaign lists now. Saved data keeps the ID it was earned with. */
export const campaignId = (id: number) => curatedMission(id)?.id ?? id;
export const campaignIds = (ids: Iterable<number>) => new Set(Array.from(ids, campaignId));

export function nextCuratedMission(id: number): number | undefined {
  const index = CURATED_CAMPAIGN.findIndex((mission) => mission.id === campaignId(id));
  return index < 0 ? undefined : CURATED_CAMPAIGN[index + 1]?.id;
}
