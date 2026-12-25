import { describe, expect, it } from 'vitest';
import { CURATED_CAMPAIGN } from '../shared/machine-curated-campaign.ts';
import {
  campaignChapterProgress,
  filteredCampaign,
  initialCampaignFilters,
  recommendedMission,
} from './campaign-browser-model.ts';

describe('W05 curated campaign discovery', () => {
  it('combines title search with chapter, difficulty, concept and completion filters', () => {
    const mission = CURATED_CAMPAIGN.find((item) => item.replaces === -3)!;
    const completed = new Set([mission.id]);
    const filters = {
      ...initialCampaignFilters(),
      query: '  ' + mission.title.toUpperCase() + '  ',
      chapter: String(mission.chapter),
      difficulty: mission.difficulty,
      concept: mission.concepts[0],
      status: 'solved' as const,
    };
    expect(filteredCampaign(filters, completed).map((item) => item.id)).toEqual([mission.id]);
    expect(filteredCampaign({ ...filters, status: 'unsolved' }, completed)).toEqual([]);
    expect(filteredCampaign({ ...filters, concept: 'missing-concept' }, completed)).toEqual([]);
    expect(filteredCampaign(initialCampaignFilters(), completed)).toEqual(CURATED_CAMPAIGN);
  });

  it('recommends the first unfinished curated mission and stops after all are complete', () => {
    const completed = new Set(CURATED_CAMPAIGN.slice(0, 3).map((mission) => mission.id));
    expect(recommendedMission(completed)?.id).toBe(CURATED_CAMPAIGN[3].id);
    expect(recommendedMission(new Set(CURATED_CAMPAIGN.map((mission) => mission.id)))).toBeUndefined();
    expect(recommendedMission(new Set([3, 1000000000000]))?.id).toBe(CURATED_CAMPAIGN[0].id);
  });
});

describe('W11 campaign map', () => {
  it('shows stable chapter progress without counting generated or imported missions', () => {
    const completed = new Set(CURATED_CAMPAIGN.slice(0, 3).map((mission) => mission.id));
    completed.add(1000000000000);
    const chapters = campaignChapterProgress(completed);
    expect(chapters).toHaveLength(13);
    expect(chapters.reduce((sum, chapter) => sum + chapter.total, 0)).toBe(CURATED_CAMPAIGN.length);
    expect(chapters.reduce((sum, chapter) => sum + chapter.done, 0)).toBe(3);
    expect(chapters.every((chapter) => chapter.done <= chapter.total)).toBe(true);
    expect(campaignChapterProgress(new Set()).every((chapter) => chapter.done === 0)).toBe(true);
    const all = new Set(CURATED_CAMPAIGN.map((mission) => mission.id));
    expect(campaignChapterProgress(all).every((chapter) => chapter.done === chapter.total)).toBe(true);
  });
});
