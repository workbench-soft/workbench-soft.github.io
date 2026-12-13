import { CAMPAIGN_CHAPTERS, CURATED_CAMPAIGN } from '../shared/machine-curated-campaign.ts';
import { campaignMissionText } from './mission-campaign-text.ts';
import type { CampaignMission } from '../shared/machine-curated-types.ts';

export type CampaignFilters = {
  query: string;
  chapter: string;
  status: 'all' | 'solved' | 'unsolved';
  difficulty: string;
  concept: string;
};
export const initialCampaignFilters = (): CampaignFilters => ({
  query: '',
  chapter: '',
  status: 'all',
  difficulty: '',
  concept: '',
});

export function filteredCampaign(filters: CampaignFilters, completed: ReadonlySet<number>): CampaignMission[] {
  const query = filters.query.trim().toLocaleLowerCase();
  return CURATED_CAMPAIGN.filter(
    (mission) =>
      (!query ||
        [mission.title, campaignMissionText(mission).title].some((title) =>
          title.toLocaleLowerCase().includes(query),
        )) &&
      (!filters.chapter || String(mission.chapter) === filters.chapter) &&
      (!filters.difficulty || mission.difficulty === filters.difficulty) &&
      (!filters.concept || mission.concepts.includes(filters.concept)) &&
      (filters.status === 'all' || completed.has(mission.id) === (filters.status === 'solved')),
  );
}

export const recommendedMission = (completed: ReadonlySet<number>) =>
  CURATED_CAMPAIGN.find((mission) => !completed.has(mission.id));

export function campaignChapterProgress(completed: ReadonlySet<number>) {
  return CAMPAIGN_CHAPTERS.map((chapter) => {
    const missions = CURATED_CAMPAIGN.filter((mission) => mission.chapter === chapter.id);
    return {
      id: chapter.id,
      title: chapter.title,
      total: missions.length,
      done: missions.filter((mission) => completed.has(mission.id)).length,
    };
  });
}
