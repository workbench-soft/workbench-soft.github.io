import { CURATED_CAMPAIGN } from '../shared/machine-curated-campaign.ts';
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
      (!query || mission.title.toLocaleLowerCase().includes(query)) &&
      (!filters.chapter || String(mission.chapter) === filters.chapter) &&
      (!filters.difficulty || mission.difficulty === filters.difficulty) &&
      (!filters.concept || mission.concepts.includes(filters.concept)) &&
      (filters.status === 'all' || completed.has(mission.id) === (filters.status === 'solved')),
  );
}

export const recommendedMission = (completed: ReadonlySet<number>) =>
  CURATED_CAMPAIGN.find((mission) => !completed.has(mission.id));
