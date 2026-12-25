import { CURATED_CAMPAIGN, campaignId } from './machine-curated-campaign.ts';
import type { CampaignMission, ChapterId } from './machine-curated-types.ts';
import { fromList } from './machine-deferred-list.ts';

export type CampaignSeriesId = 'gravity' | 'workshop' | 'logic' | 'master' | 'depth';
export type CampaignSeries = { id: CampaignSeriesId; missions: readonly CampaignMission[] };

const groups: readonly { id: CampaignSeriesId; chapters: readonly ChapterId[] }[] = [
  { id: 'gravity', chapters: [1, 2, 3, 11] },
  { id: 'workshop', chapters: [4, 5, 6, 13] },
  { id: 'logic', chapters: [7, 8] },
  { id: 'master', chapters: [9, 10] },
  { id: 'depth', chapters: [12] },
];

/** Independent routes over the authored catalogue. Every mission belongs to exactly one route. */
export const CAMPAIGN_SERIES: readonly CampaignSeries[] = groups.map(({ id, chapters }) => {
  const missions = fromList(CURATED_CAMPAIGN, () =>
    CURATED_CAMPAIGN.filter((mission) => chapters.includes(mission.chapter)),
  );
  return {
    id,
    get missions() {
      return missions();
    },
  };
});

const byMission = fromList(
  CURATED_CAMPAIGN,
  () => new Map(CAMPAIGN_SERIES.flatMap((series) => series.missions.map((m) => [m.id, series] as const))),
);

export const campaignSeriesFor = (level: number) => byMission().get(campaignId(level));

export function seriesNextMission(level: number) {
  const missions = campaignSeriesFor(level)?.missions;
  const index = missions?.findIndex((mission) => mission.id === campaignId(level)) ?? -1;
  return index < 0 ? undefined : missions?.[index + 1]?.id;
}

export function seriesRecommended(series: CampaignSeries, completed: ReadonlySet<number>, skips: readonly number[]) {
  const open = series.missions.filter((mission) => !completed.has(mission.id));
  return open.find((mission) => !skips.includes(mission.id)) ?? open[0];
}

export function seriesProgress(series: CampaignSeries, completed: ReadonlySet<number>) {
  const total = series.missions.length;
  const done = series.missions.filter((mission) => completed.has(mission.id)).length;
  return { done, total, earned: total > 0 && done === total };
}
